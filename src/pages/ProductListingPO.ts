import { Locator, Page } from '@playwright/test';
import { ProductBrand } from '../types/StoreEnums';

/**
 * Page Object para filtros y tarjetas de la página de resultados.
 */
export class ProductListingPO {
  private readonly productCards: Locator;
  private readonly resultHeading: Locator;

  public constructor(private readonly page: Page) {
    this.productCards = this.page.locator('a[href*="/tienda/pdp/"]');
    this.resultHeading = this.page.getByRole('heading', { level: 1 });
  }

  /** Encabezado principal del resultado, usado con aserciones web-first. */
  public getResultHeading(): Locator {
    return this.resultHeading;
  }

  /** Checkbox de marca: el nombre accesible incluye también el conteo del filtro. */
  public getBrandCheckbox(brand: ProductBrand): Locator {
    return this.page.getByRole('checkbox', {
      name: new RegExp(`^${brand}\\s*\\(`, 'i'),
    });
  }

  /** Cantidad de tarjetas cargadas; equivale a consultar el tamaño de una colección. */
  public async getProductCount(): Promise<number> {
    return this.productCards.count();
  }

  /**
   * Convierte el locator de lista en una colección tipada.
   * `.all()` devuelve `Promise<Locator[]>`, por eso se espera con `await`.
   */
  public async getProductCards(): Promise<Locator[]> {
    return this.productCards.all();
  }

  /** Usa `nth(index)` para seleccionar una tarjeta por posición, comenzando en cero. */
  public getProductCardAt(index: number): Locator {
    return this.productCards.nth(index);
  }

  /** Locator de la primera tarjeta, equivalente a tomar el primer resultado. */
  public getFirstProductCard(): Locator {
    return this.productCards.first();
  }

  /** Locator de la última tarjeta para comparar los extremos de la lista. */
  public getLastProductCard(): Locator {
    return this.productCards.last();
  }

  /** Extrae todos los títulos en una sola llamada y los entrega como `string[]`. */
  public async getProductTitles(): Promise<string[]> {
    const titles = await this.productCards.locator('h3').allTextContents();
    return titles.map((title) => title.trim());
  }

  /** Devuelve el título de la tarjeta recibida sin exponerla a la capa Steps. */
  public async getProductTitle(card: Locator): Promise<string> {
    return (await card.locator('h3').innerText()).trim();
  }

  /** Texto visual del precio principal; el precio anterior tachado queda excluido. */
  public async getProductPriceText(card: Locator): Promise<string> {
    return (await card.locator('[class*="text-price-primary"]').first().innerText()).trim();
  }

  /** Ruta relativa del PDP asociado a la tarjeta. */
  public async getProductHref(card: Locator): Promise<string | null> {
    return card.getAttribute('href');
  }
}
