import { Before, After, Status, setDefaultTimeout } from '@cucumber/cucumber';
import { chromium } from '@playwright/test';
import { CustomWorld } from './world';
import { LoginActions } from '../actions/LoginActions';

setDefaultTimeout(60 * 1000);

// $env:HEADLESS="false"; npm test
Before(async function (this: CustomWorld) {
  const isHeadless = process.env.HEADLESS !== 'false';
  this.browser = await chromium.launch({
    headless: isHeadless,
    args: ['--start-maximized'], // Inicia la ventana del navegador maximizada
  });
  this.context = await this.browser.newContext({
    viewport: null, // Permite que el contenido use todo el ancho y alto de la ventana
  });
  this.page = await this.context.newPage();
  this.loginActions = new LoginActions(this.page);
});

After(async function (this: CustomWorld, scenario) {
  try {
    if (scenario.result?.status === Status.FAILED && this.page) {
      const screenshot = await this.page.screenshot({ fullPage: true });
      this.attach(screenshot, 'image/png');
    }
  } finally {
    if (this.page) {
      await this.page.close().catch(() => {});
    }
    if (this.context) {
      await this.context.close().catch(() => {});
    }
    if (this.browser) {
      await this.browser.close().catch(() => {});
    }
  }
});
