import { runQAWorkflow } from './qa-orchestrator';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';


async function main() {

  const requirement = `
  As a registered user, I want to submit my registered email
  address through the password reset form so that the system
  can validate my email address and initiate a password reset
  request.
`;


  console.log('\nStarting Agentic QA Workflow...\n');

try {
  const result = await runQAWorkflow(
  requirement,
  'http://localhost:3000'
);

// Create the directory for generated Playwright tests
const generatedTestsDirectory = resolve(
  process.cwd(),
  'tests/generated'
);

await mkdir(generatedTestsDirectory, { recursive: true });

// Save each generated Playwright test as a TypeScript file
for (const generatedTest of result.automationResult.generatedTests) {
  const testFilePath = resolve(
    generatedTestsDirectory,
    generatedTest.testFileName
  );

  await writeFile(
    testFilePath,
    generatedTest.testCode,
    'utf-8'
  );

  console.log(`Generated Playwright test saved to: ${testFilePath}`);
}

const reportsDirectory = resolve(process.cwd(), 'reports');

await mkdir(reportsDirectory, { recursive: true });

const reportPath = resolve(
  reportsDirectory,
  'qa-workflow-result.json'
);

await writeFile(
  reportPath,
  JSON.stringify(result, null, 2),
  'utf-8'
);

console.log(`QA report saved to: ${reportPath}`);


  console.log('\nFINAL QA WORKFLOW RESULT:\n');
  console.log(JSON.stringify(result, null, 2));

} catch (error) {
  console.error('Agentic QA Workflow failed:', error);
}

}

main();