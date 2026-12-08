import { runQAWorkflow } from './qa-orchestrator';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';


async function main() {

  const requirement = `
    As a registered user, I want to reset my password
    using my registered email address so that I can
    regain access to my account if I forget my password.
  `;


  console.log('\nStarting Agentic QA Workflow...\n');

try {
  const result = await runQAWorkflow(requirement);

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