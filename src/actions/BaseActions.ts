import { Page, Locator } from '@playwright/test';

/**
 * Capa 2: Base Actions
 * Proporciona métodos reutilizables sobre la API de Playwright Page con auto-waiting.
 */
export abstract class BaseActions {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async navigate(url: string): Promise<void> {
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  async click(locator: Locator): Promise<void> {
    await locator.click();
  }

  async fill(locator: Locator, text: string): Promise<void> {
    await locator.fill(text);
  }

  async getText(locator: Locator): Promise<string> {
    const text = await locator.textContent();
    return text ? text.trim() : '';
  }

  async isVisible(locator: Locator): Promise<boolean> {
    return await locator.isVisible();
  }

  getCurrentUrl(): string {
    return this.page.url();
  }
}
