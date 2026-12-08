import { test, expect } from '@playwright/test';
import { isQAAnalysis } from '../agents/qa-analysis-agent';

test.describe('QA Analysis Response Validation', () => {

  test('should accept a valid QA analysis', () => {
    const validAnalysis = {
      requirement: 'User can reset their password',
      functionality: ['Password reset'],
      positiveScenarios: ['User resets password successfully'],
      negativeScenarios: ['Invalid email address'],
      edgeCases: ['Multiple reset requests'],
      securityConsiderations: ['Protect reset process'],
      risks: ['Account takeover'],
      clarificationQuestions: ['What is the token expiry time?']
    };

    expect(isQAAnalysis(validAnalysis)).toBe(true);
  });

  test('should reject a response with a missing field', () => {
    const invalidAnalysis = {
      requirement: 'User can reset their password',
      functionality: ['Password reset'],
      positiveScenarios: ['Successful reset'],
      negativeScenarios: ['Invalid email'],
      edgeCases: ['Multiple requests'],
      securityConsiderations: ['Protect reset process'],
      risks: ['Account takeover']
      // clarificationQuestions is missing
    };

    expect(isQAAnalysis(invalidAnalysis)).toBe(false);
  });

  test('should reject a field containing a string instead of an array', () => {
    const invalidAnalysis = {
      requirement: 'User can reset their password',
      functionality: 'Password reset',
      positiveScenarios: ['Successful reset'],
      negativeScenarios: ['Invalid email'],
      edgeCases: ['Multiple requests'],
      securityConsiderations: ['Protect reset process'],
      risks: ['Account takeover'],
      clarificationQuestions: ['What is the expiry time?']
    };

    expect(isQAAnalysis(invalidAnalysis)).toBe(false);
  });

  test('should reject a response with a missing requirement', () => {
    const invalidAnalysis = {
      functionality: ['Password reset'],
      positiveScenarios: ['Successful reset'],
      negativeScenarios: ['Invalid email'],
      edgeCases: ['Multiple requests'],
      securityConsiderations: ['Protect reset process'],
      risks: ['Account takeover'],
      clarificationQuestions: ['What is the expiry time?']
    };

    expect(isQAAnalysis(invalidAnalysis)).toBe(false);
  });

});
