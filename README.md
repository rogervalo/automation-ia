# Automation IA

An end-to-end authentication test suite built with **TypeScript**, **Cucumber.js**, and **Playwright**. The project verifies login, authentication errors, logout, browser lifecycle management, and failure evidence collection against the public demo application at [The Internet](https://the-internet.herokuapp.com/login).

## Table of Contents

- [Overview](#overview)
- [Technologies](#technologies)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the Tests](#running-the-tests)
- [Continuous Integration](#continuous-integration)
- [Test Coverage](#test-coverage)
- [Cucumber Tags](#cucumber-tags)
- [Browser Configuration](#browser-configuration)
- [Reports and Diagnostics](#reports-and-diagnostics)
- [Adding a New Test](#adding-a-new-test)
- [Code Conventions](#code-conventions)
- [Troubleshooting](#troubleshooting)
- [Specification Documents](#specification-documents)

## Overview

The suite uses Behavior-Driven Development to describe authentication behavior in Gherkin and Playwright to interact with the browser. It validates the following outcomes:

- Successful login with valid credentials
- Rejection of an unknown username
- Rejection of an incorrect password
- Logout from the secure area
- Confirmation and error messages returned by the application
- Clean browser state between scenarios
- Screenshot capture when a scenario fails

The test target is a public demonstration website. Execution requires network access and can be affected if the external service is unavailable or changed.

## Technologies

- **TypeScript**: Strictly typed implementation
- **Cucumber.js**: Gherkin scenarios and BDD step definitions
- **Playwright**: Chromium browser automation and web-first assertions
- **tsx**: TypeScript execution for Cucumber
- **Node.js**: Runtime environment
- **HTML Reporter**: Cucumber execution report

## Architecture

The project uses a strict separation of responsibilities.

### 1. BDD and orchestration

`src/features/` contains declarative Gherkin scenarios. `src/steps/` contains Cucumber glue code that:

- Delegates browser interactions to action classes
- Reads observable values returned by actions
- Uses Playwright assertions for verification
- Does not contain locators or direct Playwright DOM calls

### 2. Actions

`src/actions/` contains reusable browser workflows:

- `BaseActions.ts` provides shared navigation and interaction operations.
- `LoginActions.ts` provides login, logout, message, and secure-area workflows.

Actions perform UI interactions through locators exposed by Page Objects. This keeps business workflows separate from raw DOM definitions.

### 3. Page Objects

`src/pages/` contains locators and page-specific state access.

`LoginPO.ts` owns the login page's selectors and exposes typed getters for actions to use. Locators should not be duplicated in steps or features.

### 4. Core infrastructure

`src/core/` manages scenario infrastructure:

- `world.ts` defines `CustomWorld`, browser state, and shared action instances.
- `hooks.ts` creates a new browser context for each scenario, closes resources afterward, and captures a screenshot for failed scenarios.

## Project Structure

```text
automation-ia/
├── .github/
│   ├── copilot-instructions.md  # Repository instructions for AI agents
│   └── workflows/
│       └── ci.yml               # GitHub Actions CI workflow
├── specs/
│   └── 001-e2e-login-flow/      # Specification, plan, contracts, and tasks
├── src/
│   ├── core/
│   │   ├── hooks.ts             # Browser lifecycle and failure evidence
│   │   └── world.ts             # Cucumber CustomWorld
│   ├── actions/
│   │   ├── BaseActions.ts       # Shared browser operations
│   │   └── LoginActions.ts      # Authentication workflows
│   ├── pages/
│   │   └── LoginPO.ts           # Login page locators
│   ├── features/
│   │   └── login.feature        # Gherkin scenarios
│   └── steps/
│       └── loginSteps.ts        # Cucumber step definitions
├── cucumber.js                  # Cucumber discovery and report configuration
├── package.json                 # Dependencies and npm scripts
├── tsconfig.json                # TypeScript compiler configuration
└── README.md
```

## Prerequisites

- Node.js 18 or newer
- npm
- Internet access to the test target
- Chromium for Playwright

Install the Chromium browser if it is not already available:

```bash
npx playwright install chromium
```

## Installation

Clone the repository and install dependencies:

```bash
git clone <repository-url>
cd automation-ia
npm install
```

Verify the TypeScript configuration:

```bash
npx tsc --noEmit
```

## Running the Tests

Run the complete suite in headless Chromium:

```bash
npm test
```

Run the suite with a visible browser:

```bash
HEADLESS=false npm test
```

Run only smoke scenarios:

```bash
npx cucumber-js --tags "@smoke"
```

Run only negative scenarios:

```bash
npx cucumber-js --tags "@negative"
```

Run positive scenarios except the smoke scenario:

```bash
npx cucumber-js --tags "@positive and not @smoke"
```

Run an individual scenario by name:

```bash
npx cucumber-js --name "Successful login with valid credentials"
```

## Continuous Integration

GitHub Actions runs the CI workflow defined in `.github/workflows/ci.yml` on every push, pull request, and manual workflow dispatch. The workflow:

1. Checks out the repository and configures Node.js 20 with npm dependency caching.
2. Installs the locked dependencies with `npm ci`.
3. Installs Chromium and its Linux system dependencies for Playwright.
4. Type-checks the project with `npx tsc --noEmit`.
5. Runs the Cucumber end-to-end suite with `npm test`.
6. Uploads `reports/cucumber-report.html` as a workflow artifact, including when a previous step fails (if the report was generated).

To view the report, open the completed workflow run in GitHub and download the **cucumber-report** artifact. This workflow provides continuous integration and test validation; it does not deploy the project.

## Test Coverage

The suite currently covers:

| Scenario | Tag | Expected Result |
|---|---|---|
| Successful login | `@smoke @positive` | Valid credentials open `/secure` and display a success message |
| Unknown username | `@negative` | The login page displays `Your username is invalid!` |
| Incorrect password | `@negative` | The login page displays `Your password is invalid!` |
| Successful logout | `@positive` | The secure area logs out and returns to the login page |

The public demo credentials used by the suite are:

- Username: `tomsmith`
- Password: `SuperSecretPassword!`

These are demo credentials for the target website and are not application secrets.

## Cucumber Tags

Existing tags should be preserved when adding authentication scenarios:

- `@smoke`: A critical, fast validation path
- `@positive`: An expected successful outcome
- `@negative`: An expected failure or validation outcome

Cucumber tag expressions can combine them. For example:

```bash
npx cucumber-js --tags "@positive and not @smoke"
```

## Browser Configuration

Cucumber discovers feature files using `cucumber.js`:

- Features: `src/features/**/*.feature`
- Step definitions: `src/steps/**/*.ts`
- Core infrastructure: `src/core/**/*.ts`
- HTML report: `reports/cucumber-report.html`

The default browser is Chromium. Each scenario receives a new browser context and page, preventing cookies and navigation state from leaking between scenarios.

To run visibly, set `HEADLESS=false`:

```bash
HEADLESS=false npm test
```

## Reports and Diagnostics

After execution, Cucumber writes an HTML report to:

```text
reports/cucumber-report.html
```

Open it in a browser to inspect:

- Scenario and step status
- Step duration
- Console errors
- Failure stack traces
- Screenshots attached to failed scenarios

The `After` hook captures a full-page PNG screenshot when a scenario fails. The screenshot is attached to the Cucumber report before browser resources are closed.

## Adding a New Test

Add behavior in this order:

1. Add or update a scenario in `src/features/**/*.feature`.
2. Add or update the matching step definition in `src/steps/**/*.ts`.
3. Add or update the domain workflow in `src/actions/**/*.ts`.
4. Add or update locators and page state access in `src/pages/**/*.ts`.
5. Add browser lifecycle changes only in `src/core/**/*.ts`.

Keep Gherkin behavior-focused. The scenario should explain the outcome to a human reader, while implementation details remain in the action and Page Object layers.

Example workflow:

```text
Gherkin scenario
      ↓
Step definition
      ↓
LoginActions
      ↓
BaseActions + LoginPO
      ↓
Playwright
```

## Code Conventions

- Enable and preserve strict TypeScript settings.
- Do not use `any`.
- Do not put locators or DOM selectors in step definitions.
- Do not call `page.click()`, `page.fill()`, `page.goto()`, or `page.locator()` outside `src/actions` and `src/core`.
- Reuse `BaseActions` for common interactions.
- Keep locator fields private in Page Objects and expose typed getters.
- Use Playwright auto-waiting instead of hard-coded sleeps.
- Do not use `page.waitForTimeout()` or `setTimeout()`.
- Use web-first assertions such as `expect(locator).toBeVisible()`.
- Create and close browser state per scenario.
- Capture failure evidence in the Cucumber `After` hook.
- Run the smallest relevant test command before running the complete suite.

## Troubleshooting

### Chromium is missing

Install or repair the Playwright browser:

```bash
npx playwright install chromium
```

### The external website is unavailable

The suite depends on `https://the-internet.herokuapp.com`. If it returns errors or times out:

- Verify internet connectivity.
- Open the login URL in a browser.
- Re-run the suite after the service becomes available.
- Check the HTML report for the failure screenshot and error details.

### The suite cannot find a step

Confirm that:

- The feature phrase matches the registered step expression.
- The step file is under `src/steps/**/*.ts`.
- Cucumber configuration imports `src/steps/**/*.ts`.
- Cucumber parameters use the correct `{string}` syntax.

### TypeScript compilation fails

Run:

```bash
npx tsc --noEmit
```

Fix strict type errors before rerunning Cucumber. Do not resolve type errors by adding `any`.

### A test is flaky

- Check whether the Page Object uses a stable selector.
- Prefer Playwright assertions and auto-waiting.
- Do not add arbitrary sleeps.
- Verify that scenario state is isolated in `CustomWorld` and the Cucumber hooks.

## Specification Documents

The implementation is documented in `specs/001-e2e-login-flow/`, including:

- Feature specification
- Implementation plan
- Data model
- Research notes
- Cucumber and action contracts
- Task breakdown
- Quickstart and verification instructions

Repository-specific agent conventions are documented in [.github/copilot-instructions.md](.github/copilot-instructions.md).
