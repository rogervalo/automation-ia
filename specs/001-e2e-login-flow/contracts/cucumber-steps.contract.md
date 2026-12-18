# Interface Contract: Gherkin Features & Step Definitions

## Purpose
Define the Gherkin feature contract and matching Cucumber step definition signatures for Capa 1.

---

## 1. Gherkin Feature Specification (`src/features/login.feature`)

```gherkin
Feature: User Authentication Flow
  As a registered user
  I want to be able to authenticate into the application
  So that I can access secure area functionalities

  Background:
    Given the user navigates to the login page

  @smoke @positive
  Scenario: Successful login with valid credentials
    When the user submits username "tomsmith" and password "SuperSecretPassword!"
    Then the user should see a confirmation message containing "You logged into a secure area!"
    And the logout button should be visible

  @negative
  Scenario Outline: Failed login with invalid credentials
    When the user submits username "<username>" and password "<password>"
    Then the user should see an alert message containing "<expected_message>"

    Examples:
      | username    | password              | expected_message            |
      | invalidUser | SuperSecretPassword!  | Your username is invalid!   |
      | tomsmith    | wrongPassword!        | Your password is invalid!   |

  @positive
  Scenario: Successful logout from secure area
    Given the user submits username "tomsmith" and password "SuperSecretPassword!"
    When the user clicks the logout button
    Then the user should see a confirmation message containing "You logged out of the secure area!"
```

---

## 2. Step Definitions Contract (`src/steps/loginSteps.ts`)

```typescript
// Glue code rules:
// - Access actions through this.loginActions (instantiated via CustomWorld / Hooks)
// - Assertions MUST use expect from '@playwright/test'
// - ZERO direct selectors or DOM queries in step definitions

Given('the user navigates to the login page', async function (this: CustomWorld) {
  await this.loginActions.gotoLoginPage();
});

When('the user submits username {string} and password {string}', async function (
  this: CustomWorld,
  username: string,
  password: string
) {
  await this.loginActions.login(username, password);
});

Then('the user should see a confirmation message containing {string}', async function (
  this: CustomWorld,
  expectedMessage: string
) {
  const alertText = await this.loginActions.getFlashAlertText();
  expect(alertText).toContain(expectedMessage);
});

Then('the user should see an alert message containing {string}', async function (
  this: CustomWorld,
  expectedMessage: string
) {
  const alertText = await this.loginActions.getFlashAlertText();
  expect(alertText).toContain(expectedMessage);
});

Then('the logout button should be visible', async function (this: CustomWorld) {
  const isVisible = await this.loginActions.isLogoutButtonVisible();
  expect(isVisible).toBeTruthy();
});

When('the user clicks the logout button', async function (this: CustomWorld) {
  await this.loginActions.logout();
});
```
