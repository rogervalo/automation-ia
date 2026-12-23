# Automation IA

Framework de pruebas end-to-end con **TypeScript**, **Cucumber.js** y **Playwright**. Los escenarios navegan Liverpool México en `https://www.liverpool.com.mx` para buscar y filtrar productos, leer resultados, abrir un producto, añadirlo a la bolsa y navegar por departamentos.

> Liverpool es un sitio externo: sus productos, precios, disponibilidad, estructura y controles pueden cambiar. Un fallo de navegación o de un selector debe mostrarse como fallo real, no convertirse en un éxito simulado.

## Arquitectura

```text
Gherkin Feature
      ↓
Cucumber Steps
      ↓
LiverpoolActions → BaseActions
      ↓
HomePO / ProductListingPO / ProductDetailPO / CartPO
      ↓
Playwright Page and Locator
```

- `src/features/`: comportamiento de usuario en Gherkin.
- `src/steps/`: glue Cucumber; orquesta las Actions y valida valores devueltos.
- `src/actions/`: flujos de búsqueda, filtros, selección y bolsa.
- `src/pages/`: locators y estado observable, agrupados por página.
- `src/types/`: interfaz `Product` y enums de la tienda.
- `src/core/`: `CustomWorld`, instancia aislada por escenario, y hooks de navegador/evidencia.
- `src/actions/BaseActions.ts`: navegación e interacciones compartidas.

Los Steps no contienen CSS, XPath ni llamadas directas de interacción a `Page`. Las interacciones y locators permanecen en Actions y Page Objects.

## Estructura principal

```text
src/
├── actions/
│   ├── BaseActions.ts
│   └── LiverpoolActions.ts
├── core/
│   ├── hooks.ts
│   └── world.ts
├── features/
│   └── liverpool-shopping.feature
├── pages/
│   ├── CartPO.ts
│   ├── HomePO.ts
│   ├── ProductDetailPO.ts
│   └── ProductListingPO.ts
├── steps/
│   └── liverpoolSteps.ts
└── types/
    ├── Product.ts
    └── StoreEnums.ts
```

Los documentos de `specs/001-e2e-login-flow/` describen el framework anterior de autenticación y se conservan como referencia histórica; no son contratos de los escenarios actuales.

## Escenarios cubiertos

| Escenario | Tag | Validación |
|---|---|---|
| Búsqueda y filtro por marca | `@smoke @positive` | Resultados para laptop filtrados por Acer |
| Extracción de productos | `@positive` | Títulos y precios de la primera página; precio no nulo ni negativo |
| Detalle y bolsa | `@positive` | El tercer resultado coincide con el PDP y aumenta el contador |
| Navegación por departamento | `@positive` | Menú de categorías, URL y encabezado de Electrónica |

Se conservan los tags `@smoke`, `@positive` y `@negative` para facilitar futuras extensiones.

## Ejecutar y verificar

Instala dependencias y Chromium si aún no están disponibles:

```bash
npm install
npx playwright install chromium
```

Comandos frecuentes:

```bash
npx tsc --noEmit
npm test
npx cucumber-js --tags "@smoke"
HEADLESS=false npm test
```

Cada escenario obtiene un contexto de navegador independiente. Al fallar, el hook adjunta una captura de pantalla al reporte `reports/cucumber-report.html`.

## Guía de TypeScript y Playwright

### Tipos y colecciones

`Product` es una `interface`: define la forma de un producto sin crear una clase en tiempo de ejecución. `Product[]` es un arreglo tipado y `Locator[]` representa una colección de locators.

En `ProductListingPO` y `LiverpoolActions` hay equivalentes modernos a `findElements`:

```typescript
const count: number = await locator.count();
const locators: Locator[] = await locator.all();
const thirdCard: Locator = locator.nth(2);
const firstCard: Locator = locator.first();
const lastCard: Locator = locator.last();
const titles: string[] = await locator.allTextContents();
```

`count`, `all` y `allTextContents` son asíncronos, por eso se usa `await`. Para recorrer resultados y construir objetos tipados se usa `for...of`. Un `Map<string, Product>` guarda los productos por URL y evita duplicados.

### Enums

`StoreDepartment` y `ProductBrand` limitan los valores aceptados. En lugar de pasar una cadena arbitraria como departamento, el código la resuelve a un miembro del enum y falla explícitamente si no existe.

### Modificadores y constantes

- `private`: restringe un campo o método a su clase, por ejemplo, los locators del Page Object.
- `public`: documenta la interfaz disponible para otras capas; también es el acceso predeterminado en TypeScript.
- `protected`: permite que la clase base y sus subclases compartan un miembro. `BaseActions.page` utiliza este acceso.
- `static readonly`: constante asociada a la clase y no a cada instancia. Es el patrón habitual en TypeScript para algo parecido a `static final` de Java; TypeScript no tiene el modificador `final`.

### Promesas y errores

Los métodos de Playwright devuelven promesas. `async` permite usar `await` para esperar cada operación en orden y propagar los errores. Los `try/catch` agregan contexto al error original mediante `Error` con `cause`, pero lo vuelven a lanzar; no ocultan fallos con valores por defecto.

Las aserciones `expect(locator).toBeVisible()`, `toBeChecked()` y `toHaveURL()` son web-first: Playwright reintenta hasta que se cumpla la condición o venza el timeout configurado. No se usan sleeps arbitrarios.

## Agregar un escenario

1. Describe el comportamiento en `src/features/`.
2. Conecta el lenguaje Gherkin en `src/steps/`.
3. Implementa el flujo en `LiverpoolActions` o una Action específica.
4. Coloca los locators en el Page Object correspondiente.
5. Añade tipos o enums solo si representan datos del dominio.
6. Ejecuta primero el tag afectado y luego `npx tsc --noEmit`; usa `npm test` cuando el cambio afecte varias capas.

## Requisitos

- Node.js 18 o posterior.
- Acceso de red al sitio Liverpool.
- Chromium instalado para Playwright.
