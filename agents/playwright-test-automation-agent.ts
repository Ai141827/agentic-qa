import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { QAAnalysis } from './qa-analysis-agent';
import type { TestCaseGeneration } from './test-case-generation-agent';
import type { TestCaseReviewResult } from './test-case-review-agent';

// Input required by the Playwright automation agent
export interface PlaywrightAutomationInput {
    requirement: string;
    qaAnalysis: QAAnalysis;
    reviewResult: TestCaseReviewResult;
    generatedCases: TestCaseGeneration;
    applicationUrl: string;
}



// Represents the generated Playwright test
export interface GeneratedPlaywrightTest {
    testCaseId: string;
    testName: string;
    testFileName: string;
    testCode: string;
}

// Represents the complete automation generation result
export interface PlaywrightTestGeneration {
    generatedTests: GeneratedPlaywrightTest[];
}

// Represents the response returned by Ollama
interface OllamaResponse {
    message: {
        content: string;
    };
}

// Validate the AI-generated Playwright tests
function isPlaywrightTestGeneration(
    value: unknown
): value is PlaywrightTestGeneration {
    if (
        typeof value !== 'object' ||
        value === null ||
        Array.isArray(value)
    ) {
        return false;
    }

    const candidate = value as Record<string, unknown>;

    if (!Array.isArray(candidate.generatedTests)) {
        return false;
    }

    return candidate.generatedTests.every((item: unknown) => {
        if (
            typeof item !== 'object' ||
            item === null ||
            Array.isArray(item)
        ) {
            return false;
        }

        const generatedTest = item as Record<string, unknown>;

        return (
            typeof generatedTest.testCaseId === 'string' &&
            typeof generatedTest.testName === 'string' &&
            typeof generatedTest.testFileName === 'string' &&
            typeof generatedTest.testCode === 'string'
        );
    });
}

export async function generatePlaywrightTests(
    input: PlaywrightAutomationInput
): Promise<PlaywrightTestGeneration> {

    // Read the Playwright test generation instructions
    const promptPath = resolve(
        process.cwd(),
        'prompts/generate-playwright-tests.md'
    );

    const systemPrompt = await readFile(promptPath, 'utf-8');

    

    // Get only the individually approved test case IDs
    const approvedTestCaseIds = new Set(
        input.reviewResult.testCaseReviews
            .filter((review) => review.status === 'Approved')
            .map((review) => review.testCaseId)
    );

    // Keep only test cases that have been approved
    const approvedTestCases = input.generatedCases.testCases.filter(
        (testCase) => approvedTestCaseIds.has(testCase.testCaseId)
    );

    // Stop if there are no approved test cases to automate
    if (approvedTestCases.length === 0) {
        return {
            generatedTests: []
        };
    }

    // Allow up to 5 minutes for Ollama to respond
const timeoutSignal = AbortSignal.timeout(300000);

    // Send the input data to the local Ollama API
    const response = await fetch('http://localhost:11434/api/chat', {
        method: 'POST',
        signal: timeoutSignal,
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: 'qwen3.5:9b',
            messages: [
                {
                    role: 'system',
                    content: systemPrompt
                },
                {
                    role: 'user',
                    content: JSON.stringify({
                        requirement: input.requirement,
                        qaAnalysis: input.qaAnalysis,
                        approvedTestCases: approvedTestCases,
                        applicationUrl: input.applicationUrl
                    }, null, 2)
                }
            ],
            format: 'json',
            stream: false,
            options: {
                temperature: 0.2
            }
        })
    });

    // Check whether Ollama returned a successful response
    if (!response.ok) {
        throw new Error(
            `Ollama API error: ${response.status} ${response.statusText}`
        );
    }

    // Read the response from Ollama
    const result = await response.json() as OllamaResponse;

    // Parse the AI-generated JSON
    const generatedTests: unknown = JSON.parse(result.message.content);

    // Validate the generated Playwright tests
    if (!isPlaywrightTestGeneration(generatedTests)) {
        throw new Error(
            'Invalid AI response: incorrect Playwright test structure.'
        );
    }

    return generatedTests;
}

