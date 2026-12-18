import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../core/world';

/**
 * Capa 1: Step Definitions
 * Orquestación pura: delega exclusivamente en LoginActions y realiza aserciones con expect.
 * PROHIBIDO: selectores o llamadas directas a Playwright Page/Locator en este archivo.
 */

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
