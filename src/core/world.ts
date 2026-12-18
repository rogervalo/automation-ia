import { setWorldConstructor, World, IWorldOptions } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page } from '@playwright/test';
import { LoginActions } from '../actions/LoginActions';

/**
 * Capa 3: Core - CustomWorld
 * Contexto Cucumber extendido para administrar el ciclo de vida de Playwright y acciones compartidas.
 */
export class CustomWorld extends World {
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;
  loginActions!: LoginActions;

  constructor(options: IWorldOptions) {
    super(options);
  }
}

setWorldConstructor(CustomWorld);
