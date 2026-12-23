import { expect, Locator, Page } from '@playwright/test';
import { BaseActions } from './BaseActions';
import { CartPO } from '../pages/CartPO';
import { HomePO } from '../pages/HomePO';
import { ProductDetailPO } from '../pages/ProductDetailPO';
import { ProductListingPO } from '../pages/ProductListingPO';
import { Product } from '../types/Product';
import { ProductBrand, StoreDepartment } from '../types/StoreEnums';

/**
 * Flujos de usuario de Liverpool. `private` oculta los Page Objects y `public`
 * define los métodos que pueden orquestar los Steps.
 */
export class LiverpoolActions extends BaseActions {
  /** En TypeScript, `static readonly` es el patrón usual para una constante de clase. */
  public static readonly HOME_URL = 'https://www.liverpool.com.mx/tienda/home';

  private static readonly DEPARTMENT_PATHS: ReadonlyMap<StoreDepartment, string> = new Map([
    [StoreDepartment.Women, '/tienda/mujer/catst4003072'],
    [StoreDepartment.Men, '/tienda/hombre/cat5020003'],
    [StoreDepartment.Electronics, '/tienda/electrónica/cat5150041'],
    [StoreDepartment.Home, '/tienda/hogar/catst8233783'],
  ]);

  private readonly homePO: HomePO;
  private readonly listingPO: ProductListingPO;
  private readonly detailPO: ProductDetailPO;
  private readonly cartPO: CartPO;

  public constructor(page: Page) {
    super(page);
    this.homePO = new HomePO(page);
    this.listingPO = new ProductListingPO(page);
    this.detailPO = new ProductDetailPO(page);
    this.cartPO = new CartPO(page);
  }

  /** Abre la portada de Liverpool. `await` espera la promesa de navegación. */
  public async openHome(): Promise<void> {
    await this.navigate(LiverpoolActions.HOME_URL);
    await expect(this.page).toHaveTitle(/Liverpool/i, { timeout: 15_000 });
    await expect(this.homePO.getSearchBox()).toBeVisible({ timeout: 15_000 });
  }

  /** Busca un término y espera a que la URL represente la consulta enviada. */
  public async searchProducts(searchTerm: string): Promise<void> {
    const searchBox = this.homePO.getSearchBox();
    await searchBox.fill(searchTerm);
    await searchBox.press('Enter');

    const encodedTerm = encodeURIComponent(searchTerm).replaceAll('%20', '\\+');
    await expect(this.page).toHaveURL(new RegExp(`[?&]s=${encodedTerm}(?:&|$)`));
    await expect(this.listingPO.getResultHeading()).toBeVisible();
  }

  /** Aplica el filtro de marca mediante el checkbox accesible del sitio. */
  public async filterProductsByBrand(brand: ProductBrand): Promise<void> {
    const brandCheckbox = this.listingPO.getBrandCheckbox(brand);
    await brandCheckbox.click();
    await expect(brandCheckbox).toBeChecked({ timeout: 15_000 });
    await expect(this.listingPO.getFirstProductCard()).toBeVisible();
  }

  /** Devuelve los nombres visibles; `.allTextContents()` los tipa como `string[]`. */
  public async getProductTitles(): Promise<string[]> {
    return this.listingPO.getProductTitles();
  }

  /**
   * Extrae resultados a un arreglo `Product[]`; un `Map` evita duplicados por URL.
   * El bucle `for...of` deja explícita la lectura asíncrona de cada tarjeta.
   */
  public async getProducts(): Promise<Product[]> {
    const cards: Locator[] = await this.listingPO.getProductCards();
    const productsByUrl = new Map<string, Product>();

    for (const [index, card] of cards.entries()) {
      try {
        const title = await this.listingPO.getProductTitle(card);
        const priceText = await this.listingPO.getProductPriceText(card);
        const href = await this.listingPO.getProductHref(card);

        if (!title || !href) {
          throw new Error('La tarjeta no contiene título o enlace de detalle.');
        }

        productsByUrl.set(href, {
          title,
          price: LiverpoolActions.parsePrice(priceText),
          priceText,
          href,
        });
      } catch (error) {
        // El error original se conserva como `cause`; no se transforma en un falso éxito.
        throw new Error(`No se pudo extraer el producto en la posición ${index + 1}.`, {
          cause: error,
        });
      }
    }

    return [...productsByUrl.values()];
  }

  /** Lee un producto del resultado y navega a su detalle usando el índice cero-based. */
  public async openProductAt(index: number): Promise<Product> {
    const productCount = await this.listingPO.getProductCount();

    if (!Number.isInteger(index) || index < 0 || index >= productCount) {
      throw new RangeError(`Índice ${index} fuera del rango de ${productCount} productos.`);
    }

    const card = this.listingPO.getProductCardAt(index);
    const title = await this.listingPO.getProductTitle(card);
    const priceText = await this.listingPO.getProductPriceText(card);
    const href = await this.listingPO.getProductHref(card);

    if (!href) {
      throw new Error(`El producto "${title}" no tiene enlace de detalle.`);
    }

    const product: Product = {
      title,
      priceText,
      href,
      price: LiverpoolActions.parsePrice(priceText),
    };

    await card.click();
    await expect(this.detailPO.getProductTitle()).toBeVisible();
    return product;
  }

  /** Lee título y precio del PDP y agrega contexto útil si cambia la página remota. */
  public async getProductDetails(): Promise<Product> {
    try {
      const [title, priceText] = await Promise.all([
        this.detailPO.getProductTitle().innerText(),
        this.detailPO.getProductPrice().innerText(),
      ]);

      return {
        title: title.trim(),
        priceText: priceText.trim(),
        price: LiverpoolActions.parsePrice(priceText),
        href: this.page.url(),
      };
    } catch (error) {
      throw new Error('No se pudieron leer los datos del detalle de producto.', {
        cause: error,
      });
    }
  }

  /** Agrega el producto actual a la bolsa y espera la actualización del contador. */
  public async addCurrentProductToBag(): Promise<void> {
    await this.detailPO.getAddToBagButton().click();
    await expect(this.cartPO.getCartLink()).toBeVisible();
  }

  public async getCartItemCount(): Promise<number> {
    return this.cartPO.getItemCount();
  }

  /** Aserción web-first: Playwright reintenta hasta que el badge muestre el nuevo total. */
  public async expectCartItemCount(expectedCount: number): Promise<void> {
    const countPattern = new RegExp(`(^|\\D)${expectedCount}(\\D|$)`);
    await expect(this.cartPO.getCartLink()).toContainText(countPattern);
  }

  /** Abre el menú de categorías y navega mediante el enlace del departamento elegido. */
  public async openDepartment(department: StoreDepartment): Promise<void> {
    const departmentPath = LiverpoolActions.DEPARTMENT_PATHS.get(department);

    if (!departmentPath) {
      throw new Error(`No hay una ruta configurada para "${department}".`);
    }

    await this.homePO.getCategoriesButton().click();
    await expect(this.homePO.getCategoriesDialog()).toBeVisible();

    const departmentLink = this.homePO.getDepartmentLink(department);
    await expect(departmentLink).toBeVisible();
    await departmentLink.click();

    const expectedUrl = new URL(departmentPath, LiverpoolActions.HOME_URL).toString();
    await expect(this.page).toHaveURL(expectedUrl);
    await expect(
      this.page.getByRole('heading', { name: department, exact: true }),
    ).toBeVisible();
  }

  /** Devuelve texto del encabezado después de que el llamador haya esperado su visibilidad. */
  public async getResultsHeading(): Promise<string> {
    return (await this.listingPO.getResultHeading().innerText()).trim();
  }

  /** Filtra títulos vacíos con un recorrido de arreglo tipado. */
  public async getFirstAndLastProductTitles(): Promise<[string, string]> {
    const firstTitle = await this.listingPO
      .getFirstProductCard()
      .locator('h3')
      .innerText();
    const lastTitle = await this.listingPO
      .getLastProductCard()
      .locator('h3')
      .innerText();

    return [firstTitle.trim(), lastTitle.trim()];
  }

  public getCurrentUrl(): string {
    return super.getCurrentUrl();
  }

  /** Convierte el formato visual de Liverpool (p. ej. `$6,38900`) a pesos numéricos. */
  private static parsePrice(priceText: string): number | null {
    const digits = priceText.replace(/\D/g, '');

    if (digits.length < 3) {
      return null;
    }

    const price = Number(digits) / 100;
    return Number.isFinite(price) ? price : null;
  }
}
