import { analyseRequirement } from './qa-analysis-agent';
import { generateTestCases } from './test-case-generation-agent';
import { reviewTestCases } from './test-case-review-agent';

export async function runQAWorkflow(requirement: string) {

  console.log('\nStarting Agentic QA Workflow...\n');

// Step 1: Analyse the software requirement.
console.log('Step 1: Running QA Analysis Agent...\n');

const qaAnalysis = await analyseRequirement(requirement);

console.log('QA Analysis completed successfully.\n');


// Step 2: Generate test cases.
console.log('Step 2: Running Test Case Generation Agent...\n');

const generatedCases = await generateTestCases(qaAnalysis);

console.log('Test Case Generation completed successfully.\n');


// Step 3: Review the generated test cases.
console.log('Step 3: Running Test Case Review Agent...\n');

const reviewResult = await reviewTestCases(
  requirement,
  qaAnalysis,
  generatedCases
);

console.log('Test Case Review completed successfully.\n');


// Step 4: Return the complete QA workflow result.
console.log('Agentic QA Workflow completed!\n');

return {
  requirement,
  qaAnalysis,
  generatedCases,
  reviewResult
};

}