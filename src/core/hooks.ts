import { Before, After, Status, setDefaultTimeout } from '@cucumber/cucumber';
import { chromium } from '@playwright/test';
import { CustomWorld } from './world';
import { LiverpoolActions } from '../actions/LiverpoolActions';

setDefaultTimeout(60 * 1000);

//HEADLESS=false npm test
/** Inicializa recursos de navegador separados para cada escenario Cucumber. */
Before(async function (this: CustomWorld) {
  const isHeadless = process.env.HEADLESS !== 'false';
  this.browser = await chromium.launch({
    headless: isHeadless,
    args: ['--start-maximized'],
  });
  this.context = await this.browser.newContext({
    viewport: { width: 1440, height: 1000 },
  });
  this.page = await this.context.newPage();
  this.liverpoolActions = new LiverpoolActions(this.page);
});

/** Adjunta evidencia ante fallos y cierra todos los recursos aunque falle la captura. */
After(async function (this: CustomWorld, scenario) {
  try {
    if (scenario.result?.status === Status.FAILED && this.page) {
      const screenshot = await this.page.screenshot({ fullPage: true });
      this.attach(screenshot, 'image/png');
    }
  } catch (error) {
    throw new Error('No se pudo capturar o adjuntar la evidencia del escenario.', {
      cause: error,
    });
  } finally {
    try {
      if (this.browser) {
        await this.browser.close();
      } else if (this.context) {
        await this.context.close();
      } else if (this.page) {
        await this.page.close();
      }
    } catch (error) {
      throw new Error('No se pudieron cerrar los recursos de Playwright.', {
        cause: error,
      });
    }
  }
});
