import { test, expect } from '@playwright/test';
import {
  isTestCaseReviewResult,
  enforceReviewConsistency,
  hasCompleteReviewCoverage
} from '../agents/test-case-review-agent';



test.describe('Test Case Review Response Validation', () => {

  test('should accept a valid review response', () => {
    const validReview = {
      reviewStatus: 'Approved',
      overallSummary: 'All test cases have been reviewed.',
      testCaseReviews: [
        {
          testCaseId: 'TC_001',
          status: 'Approved',
          issues: [],
          recommendations: []
        }
      ],
      coverageGaps: [],
      clarificationRequired: []
    };

    expect(isTestCaseReviewResult(validReview)).toBe(true);
  });

  test('should reject a review with a missing field', () => {
  const invalidReview = {
    reviewStatus: 'Approved',
    overallSummary: 'All test cases reviewed.',
    testCaseReviews: [],
    coverageGaps: []
    // clarificationRequired is missing
  };

  expect(isTestCaseReviewResult(invalidReview)).toBe(false);
});


test('should reject an invalid review status', () => {
  const invalidReview = {
    reviewStatus: 'Completed',
    overallSummary: 'All test cases reviewed.',
    testCaseReviews: [],
    coverageGaps: [],
    clarificationRequired: []
  };

  expect(isTestCaseReviewResult(invalidReview)).toBe(false);
});


test('should reject a review with an invalid test case status', () => {
  const invalidReview = {
    reviewStatus: 'Approved',
    overallSummary: 'All test cases reviewed.',
    testCaseReviews: [
      {
        testCaseId: 'TC_001',
        status: 'Rejected',
        issues: [],
        recommendations: []
      }
    ],
    coverageGaps: [],
    clarificationRequired: []
  };

  expect(isTestCaseReviewResult(invalidReview)).toBe(false);
});

test('should change Approved to Needs Revision when issues exist', () => {
  const inconsistentReview = {
    reviewStatus: 'Approved' as const,
    overallSummary: 'Review completed.',
    testCaseReviews: [
      {
        testCaseId: 'TC_001',
        status: 'Approved' as const,
        issues: ['Expected result is vague.'],
        recommendations: []
      }
    ],
    coverageGaps: [],
    clarificationRequired: []
  };

  const result = enforceReviewConsistency(inconsistentReview);

  expect(result.testCaseReviews[0].status).toBe('Needs Revision');
  expect(result.reviewStatus).toBe('Needs Revision');
});

test('should confirm when all generated test cases have been reviewed', () => {
  const generatedCases = {
    testCases: [
      { testCaseId: 'TC_001' },
      { testCaseId: 'TC_002' },
      { testCaseId: 'TC_003' }
    ]
  };

  const review = {
    reviewStatus: 'Approved' as const,
    overallSummary: 'All test cases reviewed.',
    testCaseReviews: [
      {
        testCaseId: 'TC_001',
        status: 'Approved' as const,
        issues: [],
        recommendations: []
      },
      {
        testCaseId: 'TC_002',
        status: 'Approved' as const,
        issues: [],
        recommendations: []
      },
      {
        testCaseId: 'TC_003',
        status: 'Needs Revision' as const,
        issues: ['Expected result needs clarification.'],
        recommendations: ['Clarify expected behaviour.']
      }
    ],
    coverageGaps: [],
    clarificationRequired: []
  };

  expect(
    hasCompleteReviewCoverage(generatedCases, review)
  ).toBe(true);
});

test('should detect when a generated test case has not been reviewed', () => {
  const generatedCases = {
    testCases: [
      { testCaseId: 'TC_001' },
      { testCaseId: 'TC_002' },
      { testCaseId: 'TC_003' }
    ]
  };

  const review = {
    reviewStatus: 'Needs Revision' as const,
    overallSummary: 'One test case was not reviewed.',
    testCaseReviews: [
      {
        testCaseId: 'TC_001',
        status: 'Approved' as const,
        issues: [],
        recommendations: []
      },
      {
        testCaseId: 'TC_002',
        status: 'Needs Revision' as const,
        issues: ['Expected result needs clarification.'],
        recommendations: ['Clarify expected behaviour.']
      }
    ],
    coverageGaps: [],
    clarificationRequired: []
  };

  expect(
    hasCompleteReviewCoverage(generatedCases, review)
  ).toBe(false);
});

test('should detect duplicate test case reviews', () => {
  const generatedCases = {
    testCases: [
      { testCaseId: 'TC_001' },
      { testCaseId: 'TC_002' }
    ]
  };

  const review = {
    reviewStatus: 'Needs Revision' as const,
    overallSummary: 'Duplicate review detected.',
    testCaseReviews: [
      {
        testCaseId: 'TC_001',
        status: 'Approved' as const,
        issues: [],
        recommendations: []
      },
      {
        testCaseId: 'TC_001',
        status: 'Approved' as const,
        issues: [],
        recommendations: []
      },
      {
        testCaseId: 'TC_002',
        status: 'Approved' as const,
        issues: [],
        recommendations: []
      }
    ],
    coverageGaps: [],
    clarificationRequired: []
  };

  expect(
    hasCompleteReviewCoverage(generatedCases, review)
  ).toBe(false);
});


test('should detect reviews for test cases that were never generated', () => {
  const generatedCases = {
    testCases: [
      { testCaseId: 'TC_001' },
      { testCaseId: 'TC_002' }
    ]
  };

  const review = {
    reviewStatus: 'Approved' as const,
    overallSummary: 'All cases reviewed.',
    testCaseReviews: [
      {
        testCaseId: 'TC_001',
        status: 'Approved' as const,
        issues: [],
        recommendations: []
      },
      {
        testCaseId: 'TC_002',
        status: 'Approved' as const,
        issues: [],
        recommendations: []
      },
      {
        testCaseId: 'TC_999',
        status: 'Approved' as const,
        issues: [],
        recommendations: []
      }
    ],
    coverageGaps: [],
    clarificationRequired: []
  };

  expect(
    hasCompleteReviewCoverage(generatedCases, review)
  ).toBe(false);
});

});