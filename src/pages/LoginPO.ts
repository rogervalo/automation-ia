import { Page, Locator } from '@playwright/test';

/**
 * Capa 3: Page Object Model
 * Encapsula locators privados de Playwright, getters y setters para la página de login.
 */
export class LoginPO {
  private readonly page: Page;
  private usernameInput: Locator;
  private passwordInput: Locator;
  private submitButton: Locator;
  private flashMessage: Locator;
  private logoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator('#username');
    this.passwordInput = page.locator('#password');
    this.submitButton = page.locator('button[type="submit"]');
    this.flashMessage = page.locator('#flash');
    this.logoutButton = page.locator('a[href="/logout"]');
  }

  // Getters
  getUsernameInput(): Locator {
    return this.usernameInput;
  }

  getPasswordInput(): Locator {
    return this.passwordInput;
  }

  getSubmitButton(): Locator {
    return this.submitButton;
  }

  getFlashMessage(): Locator {
    return this.flashMessage;
  }

  getLogoutButton(): Locator {
    return this.logoutButton;
  }

  // Setters
  setUsernameInput(locator: Locator): void {
    this.usernameInput = locator;
  }

  setPasswordInput(locator: Locator): void {
    this.passwordInput = locator;
  }

  setSubmitButton(locator: Locator): void {
    this.submitButton = locator;
  }

  setFlashMessage(locator: Locator): void {
    this.flashMessage = locator;
  }

  setLogoutButton(locator: Locator): void {
    this.logoutButton = locator;
  }
}
