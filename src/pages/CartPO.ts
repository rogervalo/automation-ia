import { Locator, Page } from '@playwright/test';

/**
 * Page Object del acceso a la bolsa y su contador en la cabecera.
 */
export class CartPO {
  private readonly cartLink: Locator;

  public constructor(page: Page) {
    this.cartLink = page.locator('a[href="/tienda/cart"]');
  }

  public getCartLink(): Locator {
    return this.cartLink;
  }

  /**
   * Interpreta el badge de la bolsa. Si el sitio no muestra dígitos, la bolsa está vacía.
   */
  public async getItemCount(): Promise<number> {
    const text = await this.cartLink.textContent();
    const countText = text?.match(/\d+/)?.[0];

    return countText === undefined ? 0 : Number(countText);
  }
}
