import { Locator, Page } from '@playwright/test';

/**
 * Page Object para el detalle de producto (PDP).
 */
export class ProductDetailPO {
  private readonly productTitle: Locator;
  private readonly productPrice: Locator;
  private readonly addToBagButton: Locator;

  public constructor(page: Page) {
    this.productTitle = page.getByRole('heading', { level: 1 });
    this.productPrice = page.locator('[class*="text-price-primary"]').first();
    this.addToBagButton = page.getByTestId('add-to-bag-button');
  }

  public getProductTitle(): Locator {
    return this.productTitle;
  }

  public getProductPrice(): Locator {
    return this.productPrice;
  }

  public getAddToBagButton(): Locator {
    return this.addToBagButton;
  }
}
