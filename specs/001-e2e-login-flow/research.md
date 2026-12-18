# Research: 3-Layer E2E Automation Framework (Playwright + Cucumber + TypeScript)

## Research Context & Objectives
Establish best practices and architectural decisions for the 3-layer E2E automation framework according to project constitution and user design directives:
1. Capa 3: Page Objects (`src/pages/LoginPO.ts`) with private Playwright `Locator` instances, getters and setters.
2. Capa 2: Actions (`src/actions/BaseActions.ts` and `src/actions/LoginActions.ts`) executing interactions with Playwright.
3. Capa 1: Steps & Features (`src/features/login.feature` and `src/steps/loginSteps.ts`) using high-level action methods and `@playwright/test` `expect`.
4. Core: Infrastructure (`src/core/world.ts` and `src/core/hooks.ts`) managing browser lifecycle and screenshot attachments on failure.

---

## Technical Decisions & Findings

### Decision 1: CustomWorld and Lifecycle Management in Cucumber.js
- **Decision**: Implement `CustomWorld` in `src/core/world.ts` extending Cucumber's `World`, containing `browser: Browser`, `context: BrowserContext`, `page: Page`, and instances of Action classes (e.g. `loginActions`).
- **Rationale**:
  - Encapsulates the execution context per scenario.
  - Guarantees strict scenario isolation (each scenario receives a fresh browser context and page, preventing state leakage).
  - Allows step definitions to access instantiated Actions without directly managing raw Playwright primitives.
- **Alternatives Considered**:
  - *Global singleton browser across all tests*: Rejected because scenarios could interfere with each other's cookies, session storage, and page state.
  - *Instantiating Actions directly inside each step*: Rejected because it leads to redundant allocations and prevents passing shared context.

### Decision 2: Hooks Lifecycle & Failure Diagnostics
- **Decision**: In `src/core/hooks.ts`, implement `@cucumber/cucumber` hooks:
  - `Before`: Launch `chromium` browser (headless configurable via environment variables), create an isolated `BrowserContext` and `Page`, and instantiate `LoginActions`.
  - `After`: Inspect `scenario.result?.status`. If `Status.FAILED`, capture a screenshot (`page.screenshot()`) and attach it to the report via `this.attach(image, 'image/png')`. Always close `page`, `context`, and `browser` cleanly in a `finally` block.
- **Rationale**:
  - Fulfills FR-006 (scenario isolation) and FR-007 (automatic diagnostic artifact capture on failure).
  - Clean resource release avoids dangling browser processes in CI/CD environments.
- **Alternatives Considered**:
  - *Capturing screenshots only manually in catch blocks*: Rejected as it pollutes step logic and violates separation of concerns.

### Decision 3: Locator Encapsulation (LoginPO)
- **Decision**: `src/pages/LoginPO.ts` encapsulates DOM selectors as `private readonly` Playwright `Locator` instances created in the constructor using `page.locator(...)`. Exposes elements via getters (`getUsernameInput()`, `getPasswordInput()`, `getSubmitButton()`, `getFlashMessage()`, `getLogoutButton()`) and setters (`setUsernameInput(locator: Locator)`, etc.).
- **Rationale**:
  - Prevents leaking CSS/XPath selector strings into actions or steps.
  - If target DOM changes (e.g., `#username` becomes `input[name="user"]`), only `LoginPO.ts` requires updating.
  - Fulfills the exact user mandate for Capa 3.
- **Alternatives Considered**:
  - *Public selector strings*: Rejected because it breaks encapsulation and bypasses Playwright locator capabilities.

### Decision 4: BaseActions and LoginActions Separation
- **Decision**:
  - `src/actions/BaseActions.ts`: Base class holding the Playwright `Page` instance, providing resilient interaction methods (`navigate`, `click`, `fill`, `getText`) that leverage Playwright's built-in auto-waiting.
  - `src/actions/LoginActions.ts`: Extends `BaseActions`, instantiates `LoginPO`, and exposes domain-specific operations (`gotoLoginPage()`, `login(user, pass)`, `getFlashAlertText()`, `logout()`, `isLogoutButtonVisible()`).
- **Rationale**:
  - Decouples raw UI primitives from business-level operations.
  - Step definitions remain clean, legible, and maintainable.
- **Alternatives Considered**:
  - *Directly calling `page.click()` in steps*: Strictly prohibited by constitution and user mandate.

### Decision 5: Step Definitions and Web-First Assertions
- **Decision**: `src/steps/loginSteps.ts` imports step decorators (`Given`, `When`, `Then`) from `@cucumber/cucumber` and `expect` from `@playwright/test`. Steps execute action calls through `this.loginActions` and run assertions using `expect(actualText).toContain(...)` or `expect(isVisible).toBeTruthy()`.
- **Rationale**:
  - Maintains Capa 1 as pure orchestration.
  - Zero selectors or direct Playwright locator queries exist in steps.
  - Playwright's `expect` provides clear error diffs in Cucumber HTML reports.
- **Alternatives Considered**:
  - *Using Node's native `assert`*: Rejected because Playwright's `expect` provides superior async and matcher formatting suited for E2E testing.
