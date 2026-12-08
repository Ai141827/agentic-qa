import { reviewTestCases } from './test-case-review-agent';
import type { QAAnalysis } from './qa-analysis-agent';
import type { TestCaseGeneration } from './test-case-generation-agent';


async function main() {

  const requirement = `
    As a registered user, I want to reset my password
    using my registered email address so that I can
    regain access to my account if I forget my password.
  `;

  const sampleAnalysis: QAAnalysis = {
    requirement,
    functionality: [
      'Initiate password reset using registered email'
    ],
    positiveScenarios: [
      'Registered user initiates a password reset request'
    ],
    negativeScenarios: [
      'User enters an unregistered email address',
      'User enters an invalid email format'
    ],
    edgeCases: [
      'User submits multiple reset requests'
    ],
    securityConsiderations: [
      'Protect the password reset process from unauthorised access'
    ],
    risks: [
      'Account takeover through compromised email access'
    ],
    clarificationQuestions: [
      'What verification mechanism is used?',
      'How long is the reset link valid?'
    ]
  };


  const sampleGeneratedCases: TestCaseGeneration = {
  testCases: [
    {
      testCaseId: 'TC_001',
      scenario: 'Registered user initiates a password reset request',
      testType: 'Positive',
      preconditions: [
        'User is registered in the system'
      ],
      testSteps: [
        'Navigate to the password reset page',
        'Enter the registered email address',
        'Submit the request'
      ],
      expectedResult: 'Password reset request is processed successfully.',
      priority: 'High'
    },
    {
      testCaseId: 'TC_002',
      scenario: 'User enters an unregistered email address',
      testType: 'Negative',
      preconditions: [
        'User has access to the password reset page'
      ],
      testSteps: [
        'Enter an email address that is not registered',
        'Submit the request'
      ],
      expectedResult: 'Expected behaviour requires clarification.',
      priority: 'Medium'
    },
    {
      testCaseId: 'TC_003',
      scenario: 'User submits multiple password reset requests',
      testType: 'Edge',
      preconditions: [
        'User is registered in the system'
      ],
      testSteps: [
        'Submit multiple password reset requests'
      ],
      expectedResult: 'Expected behaviour requires clarification.',
      priority: 'Medium'
    }
  ]
};

console.log('\nReviewing test cases using Qwen...\n');

try {
  const review = await reviewTestCases(
    requirement,
    sampleAnalysis,
    sampleGeneratedCases
  );

  console.log('TEST CASE REVIEW RESULT:');
  console.log(JSON.stringify(review, null, 2));

} catch (error) {
  console.error('Test Case Review failed:', error);
}


}

main();