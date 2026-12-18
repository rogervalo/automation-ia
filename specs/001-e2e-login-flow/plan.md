# Implementation Plan: End-to-End User Authentication Flow (3-Layer Architecture)

**Branch**: `001-e2e-login-flow` | **Date**: 2026-12-12 | **Spec**: [spec.md](./spec.md)

**Input**: User description: "Implementar la arquitectura completa de las 3 capas (Core, Pages, Steps/Features) con un flujo E2E funcional de login exitoso y login con credenciales invalidas contra https://the-internet.herokuapp.com/login" with explicit Layer 1-3 file structure requirements.

## Summary

Implement a robust, deterministic End-to-End automation framework using TypeScript, Playwright, and Cucumber.js. The implementation strictly adheres to a 3-layer architecture:
- **Capa 3 - Page Objects (`src/pages/LoginPO.ts`)**: Encapsulates raw DOM locators as private Playwright `Locator` instances, exposing them via public getters and setters.
- **Capa 2 - Actions (`src/actions/BaseActions.ts`, `src/actions/LoginActions.ts`)**: Reusable base actions and page-specific business workflows invoking `LoginPO` getters and executing Playwright actions.
- **Capa 1 - Steps & Features (`src/features/login.feature`, `src/steps/loginSteps.ts`)**: Declarative Gherkin scenarios and TypeScript step definitions calling `LoginActions` methods with `@playwright/test` `expect` assertions. Zero locators or direct DOM calls in steps.
- **Core (`src/core/world.ts`, `src/core/hooks.ts`)**: Centralized `CustomWorld` and scenario lifecycle `Hooks` managing browser launch, isolated contexts, pages, and automated screenshot attachments on test failure.

## Technical Context

**Language/Version**: TypeScript 5.x / Node.js 18+ (runtime execution powered by `tsx`)

**Primary Dependencies**:
- `@cucumber/cucumber` (^13.3.0)
- `@playwright/test` (^1.65.2)
- `tsx` (^4.23.15)
- `typescript` (^7.0.2 / 5.x)

**Storage**: Local filesystem for diagnostic execution reports (`reports/cucumber-report.html`) and failure artifacts.

**Testing**: BDD E2E testing with Cucumber.js runner and Playwright assertions (`expect`).

**Target Platform**: Desktop Chromium browser (Windows, Linux, macOS).

**Project Type**: E2E Web Test Automation Framework.

**Performance Goals**: Complete suite execution in under 30 seconds across all 4 scenarios.

**Constraints**:
- Strict 3-layer modular isolation.
- Absolute prohibition of selectors or direct `page.click()` / `page.fill()` calls in `src/steps/`.
- Per-scenario browser context isolation.
- Automatic screenshot capture on scenario failure attached to report.

**Scale/Scope**: 4 initial test scenarios (valid login, invalid username, invalid password, logout), designed for modular scaling across future web domains.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **Gate 1 (Arquitectura Estricta en 3 Capas)**: PASS. The plan strictly separates Page Objects (`src/pages/`), Actions (`src/actions/`), Steps/Features (`src/steps/`, `src/features/`), and Infrastructure (`src/core/`).
- **Gate 2 (Capa 1: Orquestación Pura)**: PASS. Steps contain zero selectors, delegating 100% of interactions to `LoginActions` and using `expect` only for assertions.
- **Gate 3 (Capa 2 & 3: POM & Actions Separation)**: PASS. Locators reside exclusively as private `Locator` fields in `LoginPO.ts`. Actions reside in `LoginActions.ts` extending `BaseActions.ts`.
- **Gate 4 (Core & Ciclo de Vida)**: PASS. `Browser`, `BrowserContext`, and `Page` lifecycles are isolated inside `src/core/world.ts` and `src/core/hooks.ts`.
- **Gate 5 (Tipado Estricto & Resiliencia)**: PASS. Strict TypeScript types used throughout; auto-waiting prioritized over sleeps; web-first assertions.

## Project Structure

### Documentation (this feature)

```text
specs/001-e2e-login-flow/
├── plan.md              # Implementation plan (this document)
├── research.md          # Phase 0: Technical decisions & best practices
├── data-model.md        # Phase 1: Domain & runtime models
├── quickstart.md        # Phase 1: Execution guide & commands
├── contracts/           # Phase 1: Interface contracts
│   ├── login-actions.contract.md
│   └── cucumber-steps.contract.md
└── checklists/
    └── requirements.md  # Specification quality checklist
```

### Source Code (repository root)

```text
automation-ia/
├── cucumber.js                  # Cucumber runner configuration
├── package.json
├── tsconfig.json
└── src/
    ├── core/                    # Core infrastructure & lifecycle
    │   ├── world.ts             # CustomWorld class with browser, context, page & actions
    │   └── hooks.ts             # Before & After hooks (teardown, screenshots on failure)
    ├── pages/                   # Capa 3: Page Object Model
    │   └── LoginPO.ts           # Private locators, getters, setters
    ├── actions/                 # Capa 2: Actions layer
    │   ├── BaseActions.ts       # Base class for common Playwright interactions
    │   └── LoginActions.ts      # Domain actions orchestrating LoginPO
    ├── steps/                   # Capa 1: Step definitions (orchestration only)
    │   └── loginSteps.ts        # Steps delegating to LoginActions with Playwright expect
    └── features/                # Capa 1: BDD Gherkin specifications
        └── login.feature        # Declarative user scenarios for authentication
```

**Structure Decision**: Selected explicit 3-layer architecture with dedicated `src/actions/` and `src/pages/` to achieve clean segregation between DOM locator definitions and business action sequences.

## Complexity Tracking

| Violation / Refinement | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Explicit `src/actions/` directory alongside `src/pages/` | Separates raw locator definitions (`LoginPO.ts`) from interaction sequences (`LoginActions.ts`). Keeps locators purely descriptive and actions purely behavioral. | Combining locators and action methods in a single monolith page class increases coupling and leads to bloated page files. |
