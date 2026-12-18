---
description: "Task list for End-to-End User Authentication Flow implementation"
---

# Tasks: End-to-End User Authentication Flow (3-Layer Architecture)

**Input**: Design documents from `/specs/001-e2e-login-flow/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/`
**Constitution**: `.specify/memory/constitution.md` (Strict 3-layer architecture, zero selectors in steps)

**Organization**: Tasks are grouped by phase and user story to enable independent implementation and testing of each story.

## Format: `- [ ] [ID] [P?] [Story?] Description with file path`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: User story identifier ([US1], [US2], [US3])
- Exact file paths included in every task description

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and directory scaffolding per implementation plan.

- [X] T001 Create project folder structure (`src/core`, `src/pages`, `src/actions`, `src/features`, `src/steps`, `reports`) per `plan.md`
- [X] T002 [P] Verify dependencies and TypeScript compiler options in `tsconfig.json` and `package.json`
- [X] T003 [P] Verify Cucumber configuration in `cucumber.js` pointing to `src/features/**/*.feature` and loading `src/core/**/*.ts` and `src/steps/**/*.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure, custom world, lifecycle hooks, and base actions required before implementing any user story.

**⚠️ CRITICAL**: No user story implementation can begin until this foundational phase is complete.

- [X] T004 Implement `CustomWorld` in `src/core/world.ts` extending Cucumber's `World` with Playwright types (`Browser`, `BrowserContext`, `Page`, `LoginActions`) per `contracts/login-actions.contract.md`
- [X] T005 Implement `Before` and `After` hooks in `src/core/hooks.ts` managing browser launch/closure and failure screenshot capture attached to report per `plan.md`
- [X] T006 [P] Implement `BaseActions` abstract class in `src/actions/BaseActions.ts` wrapping common Playwright interactions per `contracts/login-actions.contract.md`
- [X] T007 Implement `LoginPO` class in `src/pages/LoginPO.ts` with private Playwright `Locator` fields, public getters, and setters per `contracts/login-actions.contract.md`
- [X] T008 Implement `LoginActions` skeleton in `src/actions/LoginActions.ts` extending `BaseActions` and instantiating `LoginPO` per `contracts/login-actions.contract.md`

**Checkpoint**: Core infrastructure ready. User story implementation can now begin.

---

## Phase 3: User Story 1 - Successful Login with Valid Credentials (Priority: P1) 🎯 MVP

**Goal**: Enable users to log in with valid credentials (`tomsmith` / `SuperSecretPassword!`), navigate to `/secure`, and view confirmation banner.

**Independent Test**: Execute `npx cucumber-js --tags "@positive and @smoke"` and verify that the browser completes login, reaches `/secure`, displays `"You logged into a secure area!"`, and validates logout button visibility.

### Implementation for User Story 1

- [X] T009 [US1] Implement login action methods (`gotoLoginPage`, `login`, `getFlashAlertText`, `isLogoutButtonVisible`) in `src/actions/LoginActions.ts` conforming to constraints on `UserCredentials.username`, `UserCredentials.password`, `UserCredentials.type`, `AuthState.state`, `AuthState.route`, and `AuthState.visibleBannerText` in `data-model.md`
- [X] T010 [P] [US1] Define Scenario "Successful login with valid credentials" in `src/features/login.feature` per `contracts/cucumber-steps.contract.md`
- [X] T011 [US1] Implement step definitions for login navigation, credential entry, confirmation message, and logout button visibility in `src/steps/loginSteps.ts` using Playwright `expect` with zero direct selectors per `contracts/cucumber-steps.contract.md`
- [X] T012 [US1] Execute and validate User Story 1 independently via `npx cucumber-js --tags "@positive and @smoke"` per `quickstart.md`

**Checkpoint**: User Story 1 (MVP) is fully functional and testable independently.

---

## Phase 4: User Story 2 - Rejected Login with Invalid Credentials (Priority: P1)

**Goal**: Provide clear error feedback when invalid credentials are provided, keeping user on `/login` with an alert banner.

**Independent Test**: Execute `npx cucumber-js --tags "@negative"` and verify alert banners for invalid username (`"Your username is invalid!"`) and invalid password (`"Your password is invalid!"`).

### Implementation for User Story 2

- [X] T013 [US2] Extend action methods in `src/actions/LoginActions.ts` to handle rejected authentication states mapping to `UserCredentials.type`, `AuthState.state`, `AuthState.route`, and `AuthState.visibleBannerText` in `data-model.md`
- [X] T014 [P] [US2] Add Scenario Outline "Failed login with invalid credentials" in `src/features/login.feature` covering invalid user and invalid password examples per `contracts/cucumber-steps.contract.md`
- [X] T015 [US2] Implement step definition in `src/steps/loginSteps.ts` asserting error alert message contents using Playwright `expect` without DOM selectors per `contracts/cucumber-steps.contract.md`
- [X] T016 [US2] Execute and validate User Story 2 independently via `npx cucumber-js --tags "@negative"` per `quickstart.md`

**Checkpoint**: User Stories 1 and 2 are fully functional and verifiable independently.

---

## Phase 5: User Story 3 - Session Logout from Secure Area (Priority: P2)

**Goal**: Enable authenticated users to log out from `/secure` and return to the login interface with logout confirmation.

**Independent Test**: Execute `npx cucumber-js --tags "@positive and not @smoke"` to verify clicking the logout button returns to `/login` and displays the logout confirmation banner.

### Implementation for User Story 3

- [X] T017 [US3] Implement `logout()` action method in `src/actions/LoginActions.ts` invoking the logout button locator from `LoginPO.getLogoutButton()` per `contracts/login-actions.contract.md`
- [X] T018 [P] [US3] Add Scenario "Successful logout from secure area" in `src/features/login.feature` per `contracts/cucumber-steps.contract.md`
- [X] T019 [US3] Implement step definition for clicking logout button in `src/steps/loginSteps.ts` per `contracts/cucumber-steps.contract.md`
- [X] T020 [US3] Execute and validate User Story 3 independently via `npx cucumber-js --tags "@positive and not @smoke"` per `quickstart.md`

**Checkpoint**: All three user stories are functional, decoupled, and testable.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validation, constitution compliance audit, and execution report verification across all stories.

- [X] T021 [P] Verify both headless and headed execution modes generating HTML report in `reports/cucumber-report.html` per `quickstart.md`
- [X] T022 Audit codebase to verify strict compliance with `.specify/memory/constitution.md` (no DOM selectors or raw Playwright calls in `src/steps/`, correct inheritance of `BaseActions`)
- [X] T023 Run full test suite regression (`npm test`) across all 4 scenarios to verify zero flakiness and completion within 30 seconds per `spec.md` SC-002 and SC-004

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Can start immediately.
- **Foundational (Phase 2)**: Depends on Phase 1. Blocks all user stories.
- **User Stories (Phases 3-5)**:
  - User Story 1 (P1 - MVP): Depends on Phase 2. Can be implemented and verified first.
  - User Story 2 (P1): Depends on Phase 2. Can be implemented in parallel with US1 or sequentially.
  - User Story 3 (P2): Depends on Phase 2 and leverages login steps established in US1.
- **Polish (Phase 6)**: Depends on completion of all desired user stories.

### Parallel Opportunities

- **Setup Phase**: T002 and T003 can be executed in parallel.
- **Foundational Phase**: T006 (`BaseActions.ts`) and T007 (`LoginPO.ts`) can be executed in parallel.
- **User Story 1**: T010 (Gherkin feature scenario) and T009 (Action methods) can be drafted in parallel before step integration T011.
- **User Story 2**: T014 (Feature outline) can be drafted in parallel with T013.
- **User Story 3**: T018 (Feature scenario) can be drafted in parallel with T017.

---

## Parallel Example: User Story 1

```bash
# Draft the Gherkin feature and the Action methods in parallel:
Task: "T010 [P] [US1] Define Scenario 'Successful login with valid credentials' in src/features/login.feature"
Task: "T009 [US1] Implement login action methods in src/actions/LoginActions.ts"

# Then bind them with the glue code step definitions:
Task: "T011 [US1] Implement step definitions in src/steps/loginSteps.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)
1. Complete Phase 1 (Setup: T001 - T003).
2. Complete Phase 2 (Foundational: T004 - T008).
3. Complete Phase 3 (User Story 1: T009 - T012).
4. **VALIDATE MVP**: Run `npx cucumber-js --tags "@smoke"` to demonstrate a working E2E test against the live login endpoint.

### Incremental Delivery
1. Foundation verified.
2. Deliver US1 (Positive Login) → MVP ready.
3. Deliver US2 (Negative Login Variations) → Robust authentication coverage.
4. Deliver US3 (Logout Session Termination) → Full lifecycle test suite complete.
5. Polish & Compliance Audit (T021 - T023).
