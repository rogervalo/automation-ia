# Automation IA project instructions

## Project purpose

This is a TypeScript end-to-end test automation project using Cucumber.js for BDD, Playwright for browser automation, and `tsx` to execute TypeScript. It validates the authentication flow at `https://the-internet.herokuapp.com/login`.

## Architecture

Keep responsibilities separated across the existing layers:

- `src/features/**/*.feature`: declarative Gherkin scenarios. Describe user behavior and business outcomes, not implementation details.
- `src/steps/**/*.ts`: Cucumber glue and orchestration only. Import Cucumber functions and domain actions; use `@playwright/test` assertions when needed.
- `src/actions/**/*.ts`: page-specific workflows and shared Playwright interaction wrappers.
- `src/pages/**/*.ts`: Playwright locators and page-specific state access.
- `src/core/**/*.ts`: Cucumber `CustomWorld`, browser/context/page lifecycle, hooks, and failure evidence.

When adding behavior, follow the data flow:

1. Add or update a Gherkin scenario in `src/features`.
2. Add or update the matching step definition in `src/steps`.
3. Delegate UI work to `LoginActions` or another action class.
4. Keep locators in the corresponding Page Object.
5. Add shared browser setup or teardown only in `src/core`.

## Hard rules

- Do not place locators, CSS/XPath strings, or direct Playwright DOM calls in `src/steps`.
- Do not call methods such as `page.click()`, `page.fill()`, `page.locator()`, or `page.goto()` outside `src/actions` and `src/core`.
- Keep locators private or expose them through getters in Page Objects.
- Do not bypass `LoginActions` or `BaseActions` to interact with the page from steps.
- Do not use `page.waitForTimeout()`, `setTimeout`, or other arbitrary sleeps. Use Playwright auto-waiting and state-based assertions.
- Do not use `any`; preserve strict TypeScript types and existing `strict: true` compiler settings.
- Keep scenario state isolated. Browser, context, and page creation belongs in `src/core/hooks.ts`; do not share state across scenarios.
- Capture and attach diagnostics for failed scenarios through the existing Cucumber hook rather than in individual steps.

## Implementation conventions

- Reuse `BaseActions` for common navigation and interaction operations.
- Add page-specific workflows to `LoginActions` or a similarly named domain action class.
- Use web-first Playwright assertions with `expect(locator)` or `expect(value)` for observable behavior.
- Use `await` consistently for Playwright and Cucumber operations.
- Return meaningful typed values from action methods instead of leaking `Locator` or `Page` objects into steps.
- Keep Gherkin steps reusable and parameterized when a scenario outline is appropriate.
- Preserve existing scenario tags: `@smoke`, `@positive`, and `@negative`.
- Add feature scenarios for user-visible behavior and focused unit coverage only when a test runner exists for that behavior.

## Configuration

- Cucumber discovers features at `src/features/**/*.feature`.
- Cucumber imports `src/core/**/*.ts` and `src/steps/**/*.ts` as configured in `cucumber.js`.
- The default browser is Chromium. `HEADLESS=false npm test` runs the suite visibly.
- Each scenario creates a new browser context and closes browser resources in the `After` hook.
- HTML results are written to `reports/cucumber-report.html`.

## Validation

Before finishing a code or test change, run the smallest relevant command first:

- Full suite: `npm test`
- Smoke scenarios: `npx cucumber-js --tags "@smoke"`
- Negative scenarios: `npx cucumber-js --tags "@negative"`
- Positive scenarios excluding smoke: `npx cucumber-js --tags "@positive and not @smoke"`
- TypeScript verification: `npx tsc --noEmit`

For UI or behavior changes, verify the relevant tagged scenarios plus `npm test` when the change affects shared infrastructure.

## Change discipline

- Make surgical changes and preserve existing public step phrases unless the feature specification requires a rename.
- Update feature files, step definitions, actions, Page Objects, contracts, and plans together when interfaces change.
- Do not add dependencies or modify package manifests for a small implementation unless the task requires a new tool.
- Inspect existing tests and specifications under `specs/001-e2e-login-flow/` before changing authentication behavior.
- Never commit credentials, environment secrets, screenshots with sensitive data, or generated reports unless the repository already intentionally tracks them.
