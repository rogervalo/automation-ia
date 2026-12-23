import { setWorldConstructor, World, IWorldOptions } from '@cucumber/cucumber';
import { Browser, BrowserContext, Page } from '@playwright/test';
import { LiverpoolActions } from '../actions/LiverpoolActions';
import { Product } from '../types/Product';

/**
 * Contexto aislado por escenario. Cucumber crea una instancia nueva de este World
 * para cada escenario, por lo que estos datos no se comparten entre pruebas.
 */
export class CustomWorld extends World {
  public browser?: Browser;
  public context?: BrowserContext;
  public page?: Page;
  public liverpoolActions!: LiverpoolActions;
  public products: Product[] = [];
  public selectedProduct?: Product;
  public cartCountBeforeAdd?: number;

  public constructor(options: IWorldOptions) {
    super(options);
  }
}

setWorldConstructor(CustomWorld);
