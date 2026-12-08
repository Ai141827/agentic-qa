import { analyseRequirement } from './qa-analysis-agent';

async function main() {
  const requirement = `
    As a registered user, I want to reset my password
    using my registered email address so that I can
    regain access to my account if I forget my password.
  `;

  console.log('\nAnalysing requirement using Qwen...\n');

  try {
    const analysis = await analyseRequirement(requirement);

    console.log('QA ANALYSIS RESULT:');
    console.log(JSON.stringify(analysis, null, 2));
  } catch (error) {
    console.error('QA Analysis failed:', error);
  }
}

main();
