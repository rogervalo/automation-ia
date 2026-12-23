import { Locator, Page } from '@playwright/test';
import { StoreDepartment } from '../types/StoreEnums';

/**
 * Page Object para la portada y el menú de departamentos de Liverpool.
 * Sus locators se crean una vez y Playwright los resuelve cuando se usan.
 */
export class HomePO {
  private readonly searchBox: Locator;
  private readonly categoriesButton: Locator;
  private readonly categoriesDialog: Locator;
  private readonly departmentLinks: Map<StoreDepartment, Locator>;

  public constructor(page: Page) {
    this.searchBox = page
      .getByPlaceholder(/Buscar por producto, categoría y más/i)
      .filter({ visible: true });

    const desktopNavigation = page.getByRole('navigation', {
      name: 'Header Navigation Desktop',
    });
    this.categoriesButton = desktopNavigation.getByRole('button', {
      name: 'Categorías',
    });

    this.categoriesDialog = desktopNavigation.getByRole('dialog');
    this.departmentLinks = new Map<StoreDepartment, Locator>([
      [
        StoreDepartment.Women,
        this.categoriesDialog
          .getByRole('link')
          .filter({ hasText: StoreDepartment.Women }),
      ],
      [
        StoreDepartment.Men,
        this.categoriesDialog
          .getByRole('link')
          .filter({ hasText: StoreDepartment.Men }),
      ],
      [
        StoreDepartment.Electronics,
        this.categoriesDialog
          .getByRole('link')
          .filter({ hasText: StoreDepartment.Electronics }),
      ],
      [
        StoreDepartment.Home,
        this.categoriesDialog
          .getByRole('link')
          .filter({ hasText: StoreDepartment.Home }),
      ],
    ]);
  }

  /** Campo de búsqueda accesible para que Actions lo rellene y envíe. */
  public getSearchBox(): Locator {
    return this.searchBox;
  }

  /** Botón que abre el diálogo con las categorías de la tienda. */
  public getCategoriesButton(): Locator {
    return this.categoriesButton;
  }

  /** Diálogo que aparece al abrir el menú principal. */
  public getCategoriesDialog(): Locator {
    return this.categoriesDialog;
  }

  /** Devuelve el enlace asociado al enum; falla explícitamente ante un valor no configurado. */
  public getDepartmentLink(department: StoreDepartment): Locator {
    const departmentLink = this.departmentLinks.get(department);

    if (!departmentLink) {
      throw new Error(`El departamento "${department}" no está configurado.`);
    }

    return departmentLink;
  }
}
