
import { generateTestCases } from './test-case-generation-agent';
import type { QAAnalysis } from './qa-analysis-agent';

async function main() {
  const sampleAnalysis: QAAnalysis = {
    requirement: 'As a registered user, I want to reset my password using my registered email address.',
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

  console.log('\nGenerating test cases using Qwen...\n');

  try {
    const result = await generateTestCases(sampleAnalysis);

    console.log('GENERATED TEST CASES:');
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('Test case generation failed:', error);
  }
}

main();
