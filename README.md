# Agentic QA Workflow

An AI-powered Quality Assurance workflow that uses multiple specialised AI agents to analyse software requirements, generate test cases, review test coverage, and create Playwright automation tests.

## Project Overview

This project demonstrates how AI agents can collaborate to support different stages of the Software Testing Life Cycle (STLC).

Instead of relying on a single AI prompt, the workflow uses multiple specialised agents, each responsible for a specific QA activity.

The agents work together through a central orchestrator, creating a structured workflow from requirement analysis through to automated test generation.

The project also includes a sample Password Reset application with a frontend and backend API, allowing generated Playwright tests to be executed against a working application.

## Agentic QA Architecture

The workflow consists of four specialised AI agents coordinated by a central orchestrator.

### Workflow


```mermaid
flowchart TD
    A["Software Requirement"] --> B["QA Analysis Agent"]
    B --> C["Test Case Generation Agent"]
    C --> D["Test Case Review Agent"]
    D --> E{"Individual Test Case Approved?"}
    E -->|Yes| F["Playwright Automation Agent"]
    E -->|No| G["Needs Revision"]
    F --> H["Generated Playwright Tests"]
    H --> I["Playwright Test Execution"]
    I --> J["Test Results and HTML Report"]

    B --> K["QA Workflow JSON Report"]
    C --> K
    D --> K
    F --> K
```


1. **QA Analysis Agent**
   - Analyses the software requirement.
   - Identifies positive scenarios, negative scenarios, edge cases, risks, and clarification questions.

2. **Test Case Generation Agent**
   - Generates structured test cases based on the QA analysis.
   - Defines preconditions, test steps, expected results, and priorities.

3. **Test Case Review Agent**
   - Reviews generated test cases against the original requirement.
   - Identifies assumptions, coverage gaps, and test cases requiring revision.
   - Determines which individual test cases are approved.

4. **Playwright Test Automation Agent**
   - Generates Playwright TypeScript tests for individually approved test cases.
   - Uses the application context to generate executable automation scripts.

### Agent Orchestration

The QA Orchestrator manages the execution sequence and passes the output of each agent to the next stage.

The workflow produces a consolidated QA report in JSON format and saves generated Playwright tests in the project.

## Technologies Used

### AI and Agent Orchestration
- **Ollama** – Local AI model runtime.
- **Qwen 3.5 (9B)** – Local language model used by the AI agents.
- **TypeScript** – Agent implementation and workflow orchestration.

### Test Automation
- **Playwright** – Browser automation and end-to-end testing.
- **Node.js** – JavaScript runtime.
- **npm** – Package management.
- **tsx** – Running TypeScript files directly.

### Application
- **HTML5** – Frontend structure.
- **CSS3** – Frontend styling.
- **JavaScript** – Frontend behaviour.
- **Node.js HTTP module** – Backend API server.

### Development Tools
- **Visual Studio Code** – Development environment.
- **Git and GitHub** – Version control and source code management.

## Project Structure

```text
agentic-qa/
│
├── agents/
│   ├── qa-analysis-agent.ts
│   ├── test-case-generation-agent.ts
│   ├── test-case-review-agent.ts
│   ├── playwright-test-automation-agent.ts
│   ├── qa-orchestrator.ts
│   └── run-qa-workflow.ts
│
├── prompts/
│   ├── analyse-requirements.md
│   ├── generate-test-cases.md
│   ├── review-test-cases.md
│   └── generate-playwright-tests.md
│
├── backend/
│   └── server.js
│
├── demo-app/
│   └── public/
│       ├── index.html
│       ├── styles.css
│       └── script.js
│
├── tests/
│   ├── generated/
│   │   └── password-reset.spec.ts
│   ├── login.spec.ts
│   ├── password-reset.spec.ts
│   ├── qa-analysis-validation.spec.ts
│   └── test-case-review-validation.spec.ts
│
├── reports/
│   └── qa-workflow-result.json
│
├── playwright.config.ts
├── package.json
├── tsconfig.json
├── .gitignore
└── README.md


## Prerequisites

Before running the project, install the following:

- Node.js and npm
- Git
- Ollama
- Qwen 3.5 (9B) model

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/Ai141827/agentic-qa.git
```

### 2. Navigate to the project folder

```bash
cd agentic-qa
```

### 3. Install dependencies

```bash
npm install
```

### 4. Install the AI model

Make sure Ollama is installed and running.

```bash
ollama pull qwen3.5:9b
```

### 5. Verify the AI model

```bash
ollama list
```

Confirm that `qwen3.5:9b` appears in the list.

## Running the Project

More instructions coming below.



### 1. Start Ollama

Make sure the Ollama application is running on your computer.

Verify that the local AI service is available:

```bash
ollama list
```

### 2. Run the Agentic QA Workflow

From the project root directory, execute:

```bash
npx tsx agents/run-qa-workflow.ts
```

The workflow will execute the following stages:

1. QA Requirement Analysis
2. Test Case Generation
3. Test Case Review
4. Playwright Test Automation Generation

### 3. View the Generated Results

The workflow generates the following outputs:

- `reports/qa-workflow-result.json` – Complete QA workflow results.
- `tests/generated/password-reset.spec.ts` – Generated Playwright automation tests.

The generated tests are based on individually approved test cases from the review agent.


## Running Playwright Tests

The project uses Playwright with TypeScript to execute browser-based automated tests.

### 1. Start the Password Reset Application

Open a terminal in the project root and run:

```bash
node backend/server.js
```

The application will be available at:

http://localhost:3000

Keep this terminal running while executing the tests.

### 2. Run the Generated Playwright Test

Open a second terminal in VS Code and execute:

```bash
npx playwright test tests/generated/password-reset.spec.ts
```

### 3. Run All Playwright Tests

To execute all tests in the configured test directory:

```bash
npx playwright test
```

### 4. View the HTML Test Report

After test execution, open the Playwright HTML report:

```bash
npx playwright show-report reports/html-report
```

The report provides details of test execution, including:

- Test results
- Execution steps
- Assertions
- Screenshots for failed tests, when available


## Current Limitations

This project is a learning and portfolio demonstration of an AI-assisted QA workflow.

Current limitations include:

- The AI agents use a locally hosted Qwen model through Ollama.
- Generated test cases and automation scripts require QA review before being used.
- The Password Reset application uses an in-memory mock database rather than a persistent database.
- The application does not send actual password reset emails.
- The Playwright automation agent currently generates tests based on the supported functionality of the demo application.
- The workflow currently processes one predefined software requirement.

## Future Improvements

Potential enhancements include:

- Introduce additional AI agents for test data generation and defect analysis.
- Improve test case validation and requirement traceability.
- Expand automated API testing.
- Add support for more application workflows and test scenarios.
- Integrate automated test execution into a CI/CD pipeline.
- Improve reporting with detailed test coverage metrics.
- Explore AI-assisted defect analysis and test maintenance.

## Project Purpose

This project was developed to explore how AI agents can support software quality assurance activities, improve test design, and accelerate test automation.

It demonstrates the practical application of AI-assisted testing while keeping QA review and validation as essential parts of the process.
