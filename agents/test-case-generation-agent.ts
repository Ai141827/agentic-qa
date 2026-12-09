import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { QAAnalysis } from './qa-analysis-agent';

export interface TestCase {
  testCaseId: string;
  scenario: string;
  testType: 'Positive' | 'Negative' | 'Edge' | 'Security';
  preconditions: string[];
  testSteps: string[];
  expectedResult: string;
  priority: 'High' | 'Medium' | 'Low';
}

export interface TestCaseGeneration {
  testCases: TestCase[];
}


interface OllamaResponse {
  message: {
    content: string;
  };
}

function isTestCaseGeneration(
  value: unknown
): value is TestCaseGeneration {
  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  if (!Array.isArray(candidate.testCases)) {
    return false;
  }

  return candidate.testCases.every((item: unknown) => {
    if (
      typeof item !== 'object' ||
      item === null ||
      Array.isArray(item)
    ) {
      return false;
    }

    const testCase = item as Record<string, unknown>;

    return (
      typeof testCase.testCaseId === 'string' &&
      typeof testCase.scenario === 'string' &&
      ['Positive', 'Negative', 'Edge', 'Security'].includes(
        testCase.testType as string
      ) &&
      Array.isArray(testCase.preconditions) &&
      testCase.preconditions.every(
        (value: unknown) => typeof value === 'string'
      ) &&
      Array.isArray(testCase.testSteps) &&
      testCase.testSteps.every(
        (value: unknown) => typeof value === 'string'
      ) &&
      typeof testCase.expectedResult === 'string' &&
      ['High', 'Medium', 'Low'].includes(
        testCase.priority as string
      )
    );
  });
}


export async function generateTestCases(
  qaAnalysis: QAAnalysis
): Promise<TestCaseGeneration> {
  // Read the test case generation instructions.
  const promptPath = resolve(
    process.cwd(),
    'prompts/generate-test-cases.md'
  );

  const systemPrompt = await readFile(promptPath, 'utf-8');

  // Allow up to 5 minutes for Ollama to respond
  const timeoutSignal = AbortSignal.timeout(300000);

  // Send the QA analysis to the local Ollama API.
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
          content: `Generate test cases from this QA analysis:\n${JSON.stringify(qaAnalysis, null, 2)}`
        }
      ],
      format: 'json',
      stream: false,
      options: {
        temperature: 0.2
      }
    })
  });

  if (!response.ok) {
    throw new Error(
      `Ollama API error: ${response.status} ${response.statusText}`
    );
  }

  const result = await response.json() as OllamaResponse;

  // Parse the AI-generated JSON.
  const generatedCases: unknown = JSON.parse(result.message.content);


  console.log(
  'RAW QWEN RESPONSE:',
  JSON.stringify(generatedCases, null, 2)
);


  // Validate the generated test cases.
  if (!isTestCaseGeneration(generatedCases)) {
    throw new Error(
      'Invalid AI response: incorrect test case structure.'
    );
  }

  return generatedCases;
}
