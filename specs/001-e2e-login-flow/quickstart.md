# Quickstart & Verification Guide: End-to-End User Authentication Flow

## Prerequisites
- Node.js (v18.x or newer)
- Repository dependencies installed (`npm install`)
- Playwright browsers installed (`npx playwright install chromium`)

---

## Running the Automated Test Suite

### 1. Standard Headless Run (Default)
Runs all Gherkin scenarios defined in `src/features/` with progress bar output:
```bash
npm test
```

### 2. Headed Execution (Visual Inspection)
Runs the browser visibly for interactive debugging:
```bash
HEADLESS=false npm test
```

### 3. Tag-Filtered Execution
Run only smoke or positive scenarios:
```bash
npx cucumber-js --tags "@smoke"
```
Run negative validation scenarios:
```bash
npx cucumber-js --tags "@negative"
```

---

## Verifying Results & Diagnostic Reports

### 1. Console Output
Successful test execution will show all scenarios and steps passing:
```text
4 scenarios (4 passed)
16 steps (16 passed)
```

### 2. HTML Execution Report
Cucumber generates a comprehensive HTML report after each test run:
- **Location**: `reports/cucumber-report.html`
- **Verification**: Open `reports/cucumber-report.html` in any browser to inspect step timing, statuses, and attached failure screenshots.

### 3. Failure & Evidence Verification
If a step or assertion fails:
- The hook defined in `src/core/hooks.ts` intercepts the scenario failure.
- A PNG screenshot is automatically captured from the active `page` instance.
- The screenshot is embedded directly into the HTML report alongside the error stack trace.
