import { Given, Then, When } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../core/world';
import { ProductBrand, StoreDepartment } from '../types/StoreEnums';

/**
 * Convierte el texto de Gherkin en un miembro enum conocido.
 * Así los valores inválidos fallan pronto y no se convierten en selectores arbitrarios.
 */
function resolveBrand(brandName: string): ProductBrand {
  const brand = Object.values(ProductBrand).find((value) => value === brandName);

  if (!brand) {
    throw new Error(`La marca "${brandName}" no está configurada.`);
  }

  return brand;
}

function resolveDepartment(departmentName: string): StoreDepartment {
  const department = Object.values(StoreDepartment).find(
    (value) => value === departmentName,
  );

  if (!department) {
    throw new Error(`El departamento "${departmentName}" no está configurado.`);
  }

  return department;
}

Given('the shopper opens the Liverpool home page', async function (this: CustomWorld) {
  await this.liverpoolActions.openHome();
});

When('the shopper searches for {string}', async function (
  this: CustomWorld,
  searchTerm: string,
) {
  await this.liverpoolActions.searchProducts(searchTerm);
});

When('the shopper filters results by brand {string}', async function (
  this: CustomWorld,
  brandName: string,
) {
  await this.liverpoolActions.filterProductsByBrand(resolveBrand(brandName));
});

Then('the results heading should be {string}', async function (
  this: CustomWorld,
  expectedHeading: string,
) {
  expect(await this.liverpoolActions.getResultsHeading()).toBe(expectedHeading);
});

Then('the filtered product list should contain results', async function (
  this: CustomWorld,
) {
  this.products = await this.liverpoolActions.getProducts();
  expect(this.products.length).toBeGreaterThan(0);
});

Then('all first-page product titles and prices should be valid', async function (
  this: CustomWorld,
) {
  const titles = await this.liverpoolActions.getProductTitles();
  const firstAndLastTitles = await this.liverpoolActions.getFirstAndLastProductTitles();
  this.products = await this.liverpoolActions.getProducts();

  expect(titles.length).toBeGreaterThan(0);
  expect(titles[0]).toBe(firstAndLastTitles[0]);
  expect(titles[titles.length - 1]).toBe(firstAndLastTitles[1]);

  for (const product of this.products) {
    expect(product.title).not.toBe('');
    expect(product.price).not.toBeNull();
    expect(product.price === null || product.price < 0).toBe(false);
  }
});

When('the shopper opens the third product in the results', async function (
  this: CustomWorld,
) {
  // `nth(2)` en Playwright representa el tercer elemento porque el índice empieza en cero.
  this.selectedProduct = await this.liverpoolActions.openProductAt(2);
  expect(this.selectedProduct.price).not.toBeNull();
});

Then('the product detail should match the selected result', async function (
  this: CustomWorld,
) {
  if (!this.selectedProduct) {
    throw new Error('No hay un producto seleccionado en este escenario.');
  }

  const detail = await this.liverpoolActions.getProductDetails();
  expect(detail.title).toBe(this.selectedProduct.title);
  expect(detail.price).toBe(this.selectedProduct.price);
});

When('the shopper adds the product to the bag', async function (
  this: CustomWorld,
) {
  this.cartCountBeforeAdd = await this.liverpoolActions.getCartItemCount();
  await this.liverpoolActions.addCurrentProductToBag();
});

Then('the bag counter should increase by one', async function (
  this: CustomWorld,
) {
  if (this.cartCountBeforeAdd === undefined) {
    throw new Error('No se capturó el contador inicial de la bolsa.');
  }

  await this.liverpoolActions.expectCartItemCount(this.cartCountBeforeAdd + 1);
});

When('the shopper navigates to department {string}', async function (
  this: CustomWorld,
  departmentName: string,
) {
  await this.liverpoolActions.openDepartment(resolveDepartment(departmentName));
});

Then('the department URL should include {string} and its heading should be {string}', async function (
  this: CustomWorld,
  expectedPath: string,
  expectedHeading: string,
) {
  expect(this.liverpoolActions.getCurrentUrl()).toContain(expectedPath);
  expect(await this.liverpoolActions.getResultsHeading()).toBe(expectedHeading);
});
