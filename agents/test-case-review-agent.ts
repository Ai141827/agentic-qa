import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

import type { QAAnalysis } from './qa-analysis-agent';
import type { TestCaseGeneration } from './test-case-generation-agent';

export interface TestCaseReview {
  testCaseId: string;
  status: 'Approved' | 'Needs Revision';
  issues: string[];
  recommendations: string[];
}

export interface TestCaseReviewResult {
  reviewStatus: 'Approved' | 'Needs Revision';
  overallSummary: string;
  testCaseReviews: TestCaseReview[];
  coverageGaps: string[];
  clarificationRequired: string[];
}

interface OllamaResponse {
  message: {
    content: string;
  };
}

export function isTestCaseReviewResult(
  value: unknown
): value is TestCaseReviewResult {

  if (
    typeof value !== 'object' ||
    value === null ||
    Array.isArray(value)
  ) {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  if (
    !['Approved', 'Needs Revision'].includes(
      candidate.reviewStatus as string
    )
  ) {
    return false;
  }

  if (typeof candidate.overallSummary !== 'string') {
    return false;
  }

  if (!Array.isArray(candidate.testCaseReviews)) {
    return false;
  }

  const validReviews = candidate.testCaseReviews.every(
    (item: unknown) => {

      if (
        typeof item !== 'object' ||
        item === null ||
        Array.isArray(item)
      ) {
        return false;
      }

      const review = item as Record<string, unknown>;

      return (
        typeof review.testCaseId === 'string' &&
        ['Approved', 'Needs Revision'].includes(
          review.status as string
        ) &&
        Array.isArray(review.issues) &&
        review.issues.every(
          (issue: unknown) => typeof issue === 'string'
        ) &&
        Array.isArray(review.recommendations) &&
        review.recommendations.every(
          (recommendation: unknown) =>
            typeof recommendation === 'string'
        )
      );
    }
  );

  return (
    validReviews &&
    Array.isArray(candidate.coverageGaps) &&
    candidate.coverageGaps.every(
      (gap: unknown) => typeof gap === 'string'
    ) &&
    Array.isArray(candidate.clarificationRequired) &&
    candidate.clarificationRequired.every(
      (question: unknown) => typeof question === 'string'
    )
  );
}

export function enforceReviewConsistency(
  review: TestCaseReviewResult
): TestCaseReviewResult {
  const testCaseReviews = review.testCaseReviews.map((item) => {
    if (item.issues.length > 0 && item.status === 'Approved') {
      return {
        ...item,
        status: 'Needs Revision' as const
      };
    }

    return item;
  });

  const hasCasesNeedingRevision = testCaseReviews.some(
    (item) => item.status === 'Needs Revision'
  );

  return {
    ...review,
    reviewStatus: hasCasesNeedingRevision
      ? 'Needs Revision'
      : 'Approved',
    testCaseReviews
  };
}


export function hasCompleteReviewCoverage(
  generatedCases: {
    testCases: { testCaseId: string }[];
  },
  review: TestCaseReviewResult
): boolean {
  const generatedIds = generatedCases.testCases.map(
    (testCase) => testCase.testCaseId
  );

  const reviewedIds = review.testCaseReviews.map(
    (item) => item.testCaseId
  );

  const hasDuplicateReviews =
    new Set(reviewedIds).size !== reviewedIds.length;

  const hasMissingReviews = generatedIds.some(
    (id) => !reviewedIds.includes(id)
  );

  const hasUnexpectedReviews = reviewedIds.some(
    (id) => !generatedIds.includes(id)
  );

  return (
    !hasDuplicateReviews &&
    !hasMissingReviews &&
    !hasUnexpectedReviews
  );
}



export async function reviewTestCases(
  requirement: string,
  qaAnalysis: QAAnalysis,
  generatedCases: TestCaseGeneration
): Promise<TestCaseReviewResult> {

  // Read the test case review instructions.
  const promptPath = resolve(
    process.cwd(),
    'prompts/review-test-cases.md'
  );

  const systemPrompt = await readFile(promptPath, 'utf-8');

const timeoutSignal = AbortSignal.timeout(600000);


  // Send the review request to the local Ollama API.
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
          content: `
Original Requirement:
${requirement}

QA Analysis:
${JSON.stringify(qaAnalysis, null, 2)}

Generated Test Cases:
${JSON.stringify(generatedCases, null, 2)}

Review the generated test cases against the original requirement and QA analysis.
`
        }
      ],
      format: 'json',
      stream: false,
      options: {
        temperature: 0.2
      }
    })
  });

  // Check whether Ollama successfully processed the request.
  if (!response.ok) {
    throw new Error(
      `Ollama API error: ${response.status} ${response.statusText}`
    );
  }

  // Read the response from Ollama.
  const result = await response.json() as OllamaResponse;

  // Convert the AI response from JSON text into an object.
  const review: unknown = JSON.parse(result.message.content);

  // Validate the AI-generated review.
  if (!isTestCaseReviewResult(review)) {
    throw new Error(
      'Invalid AI response: incorrect review JSON structure.'
    );
  }

  const consistentReview = enforceReviewConsistency(review);

  const hasCompleteCoverage = hasCompleteReviewCoverage(
    generatedCases,
    consistentReview
  );

  if (!hasCompleteCoverage) {
    throw new Error(
      'Test case review is incomplete. Some test cases are missing, duplicated, or were never generated.'
    );
  }

  return consistentReview;


}