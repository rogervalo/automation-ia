<!--
# Sync Impact Report
- Version change: Unratified Draft -> 1.0.0
- List of modified principles:
  - [PRINCIPLE_1_NAME] -> I. Arquitectura Estricta en 3 Capas
  - [PRINCIPLE_2_NAME] -> II. Capa 1: Orquestación Pura en Features y Steps (src/features, src/steps)
  - [PRINCIPLE_3_NAME] -> III. Capa 2: Page Object Model y Herencia de BasePage (src/pages)
  - [PRINCIPLE_4_NAME] -> IV. Capa 3: Infraestructura Core y Ciclo de Vida (src/core)
  - [PRINCIPLE_5_NAME] -> V. Tipado Estricto, Resiliencia y Cero Esperas Arbitrarias
- Added sections:
  - ## Arquitectura y Restricciones Técnicas
  - ## Flujo de Trabajo y Criterios de Aceptación
  - ## Governance
- Removed sections: None
- Follow-up TODOs: None
-->

# Automation IA Constitution

## Core Principles

### I. Arquitectura Estricta en 3 Capas
El framework de automatización E2E DEBE organizarse de manera estricta e inviolable en
tres capas bien diferenciadas:
1. **Capa 1 (Orquestación BDD)**: `src/features` y `src/steps`.
2. **Capa 2 (Page Object Model)**: `src/pages`.
3. **Capa 3 (Core & Infraestructura)**: `src/core`.

Cada capa tiene responsabilidades únicas y dependencias unidireccionales: Capa 1 delega
en Capa 2 y consume servicios/contexto de Capa 3. Capa 2 interactúa con el DOM mediante
la API de Playwright a través de `BasePage`. Capa 3 administra el ciclo de vida y la
configuración de ejecución. Se prohíbe el acoplamiento cruzado o salto de responsabilidades.

*Rationale*: La separación estricta evita código espagueti, reduce duplicación, simplifica
el mantenimiento ante cambios en la UI y garantiza que los escenarios BDD permanezcan legibles.

### II. Capa 1: Orquestación Pura en Features y Steps (src/features, src/steps)
La Capa 1 es de orquestación exclusiva del comportamiento de negocio y pruebas:
- `src/features`: Aloja escenarios en formato Gherkin declarativo (`.feature`). Los escenarios
  deben expresar intenciones y reglas de negocio, evitando jerga técnica o detalles de implementación.
- `src/steps`: Contiene únicamente el código de enlace (glue code) que invoca métodos de los
  Page Objects (Capa 2) o accede a variables de estado controladas a través del `CustomWorld` (Capa 3).
- **REGLA DE ORO / INNEGOCIABLE**: Queda estrictamente PROHIBIDO colocar selectores (locators,
  CSS, XPath, selectores por rol o texto) o realizar llamadas directas a las APIs de automatización
  de Playwright (`page.click()`, `page.fill()`, `page.locator()`, `page.waitForSelector()`, etc.)
  dentro de `src/steps`. Cualquier interacción con elementos de la interfaz DEBE residir en un Page Object.

*Rationale*: Mezclar selectores o APIs de automatización en los steps rompe la encapsulación,
hace que las pruebas sean frágiles y duplica mantenimiento cuando la UI cambia.

### III. Capa 2: Page Object Model y Herencia de BasePage (src/pages)
La Capa 2 encapsula toda la interacción con la interfaz de usuario:
- Cada página o componente representativo de la aplicación DEBE modelarse como una clase dentro
  de `src/pages` que extienda obligatoriamente de una `BasePage` común.
- `BasePage` encapsula la instancia de `Page` de Playwright, centraliza métodos reutilizables
  (navegación, interacciones seguras, capturas, logs contextuales) y asegura el uso consistente
  de buenas prácticas.
- Los Page Objects exponen métodos orientados a acciones de usuario y consultas de estado de la
  página (`login(user, pass)`, `isDashboardVisible()`).
- Los locators deben ser privados o accesibles mediante getters/métodos específicos dentro de la clase.

*Rationale*: Heredar de una `BasePage` estandariza el manejo de elementos y timeouts, evitando
inconsistencias en el uso directo de Playwright y reduciendo duplicación de lógica base.

### IV. Capa 3: Infraestructura Core y Ciclo de Vida (src/core)
La Capa 3 administra el entorno de ejecución, contexto y ciclo de vida de las pruebas:
- Aloja `CustomWorld` (extensión del `World` de Cucumber) y los `Hooks` (`BeforeAll`, `Before`,
  `After`, `AfterAll`).
- El ciclo de vida de las instancias de `Browser`, `BrowserContext` y `Page` de Playwright DEBE
  ser gestionado exclusivamente dentro de esta capa.
- `Hooks` aseguran aislamiento completo entre escenarios: creación de contextos limpios por escenario
  y destrucción o cierre ordenado al finalizar.
- Manejo centralizado de fallos: captura automática de evidencias (screenshots, video o Playwright
  trace) ante escenarios fallidos antes del cierre del contexto.

*Rationale*: Aislar la gestión del navegador y contexto en el core previene fugas de memoria,
falsos positivos por interferencia de estado entre tests y garantiza trazabilidad consistente.

### V. Tipado Estricto, Resiliencia y Cero Esperas Arbitrarias
El código de automatización DEBE adherirse a altos estándares de ingeniería de software:
- Uso estricto de TypeScript (`strict: true`), evitando el uso de tipo `any`. Todas las entidades,
  modelos de datos y respuestas deben tiparse adecuadamente.
- Prohibido el uso de pausas arbitrarias o hardcoded sleeps (`page.waitForTimeout()`, `setTimeout`).
  Se debe confiar en los mecanismos de auto-waiting de Playwright y en assertions basadas en estado.
- Las assertions de verificación visual o de estado de la página DEBEN utilizar las aserciones
  web-first de Playwright (`expect(locator)...`).

*Rationale*: El determinismo y la ausencia de flakiness son vitales para pruebas E2E confiables
y mantenibles en pipelines de integración continua.

## Arquitectura y Restricciones Técnicas

### Stack Tecnológico
- **Lenguaje**: TypeScript (`typescript`, ejecutado mediante `tsx` o compilado).
- **Motor E2E**: Playwright (`@playwright/test`).
- **Framework BDD**: Cucumber.js (`@cucumber/cucumber`).

### Estructura de Directorios Mandatoria
```text
.
├── cucumber.js              # Configuración general de Cucumber (paths, requires, formatters)
├── package.json
├── tsconfig.json            # Configuración TypeScript
└── src/
    ├── features/            # [Capa 1] Archivos .feature en Gherkin declarativo
    ├── steps/               # [Capa 1] Step definitions (solo orquestación; sin selectores)
    ├── pages/               # [Capa 2] Page Objects heredando de BasePage
    │   └── BasePage.ts      # [Capa 2] Clase base común para todos los Page Objects
    └── core/                # [Capa 3] Infraestructura, CustomWorld y Hooks
        ├── CustomWorld.ts   # Extensión de World con contexto de Playwright y estado
        └── hooks.ts         # Control de ciclo de vida (Before, After, screenshots, etc.)
```

### Reglas de Dependencia entre Módulos
1. `src/features` -> Consume definiciones de pasos en `src/steps`.
2. `src/steps` -> Puede importar clases de `src/pages` y tipos/contexto de `src/core`.
   **PROHIBIDO** importar locators de Playwright o interactuar directamente con el DOM.
3. `src/pages` -> Puede importar tipos de Playwright y hereda de `BasePage`.
4. `src/core` -> Administra el setup/teardown de Playwright (`chromium`, `firefox`, `webkit`),
   creación de `BrowserContext` y `Page`, y su vinculación con el `World`.

## Flujo de Trabajo y Criterios de Aceptación

### Proceso de Implementación de Pruebas
1. **Definición BDD**: Redactar el escenario en `src/features/*.feature` con lenguaje centrado en el usuario/negocio.
2. **Modelado POM**: Si se requiere nueva interacción en la UI, crear o extender la clase en `src/pages/`
   heredando de `BasePage`. Encapsular locators y métodos de acción/aserciones de página.
3. **Orquestación de Pasos**: Crear o actualizar step definitions en `src/steps/*.ts`. El step solo
   llama a métodos del Page Object correspondiente instanciado o provisto por `CustomWorld`.
4. **Verificación y Ejecución**: Ejecutar las pruebas localmente con `npm test` verificando reporte HTML
   y trazas limpias.

### Criterios de Calidad
- Cada escenario debe ser completamente independiente y ejecutable de forma aislada.
- No deben persistir datos residuales ni dependencias de orden de ejecución entre tests.
- Todo fallo en ejecución debe generar evidencia diagnóstica (screenshot/trace) organizada en `reports/`.

## Governance

- **Autoridad**: Esta constitución representa la política técnica obligatoria para el repositorio
  `automation-ia`. Ningún cambio de código o refactorización puede contradecir los principios aquí definidos.
- **Procedimiento de Enmienda**: Modificaciones a esta constitución requieren justificación técnica,
  revisión por pares y consenso del equipo.
- **Política de Versionado (SemVer)**:
  - **MAJOR**: Modificaciones que alteren o eliminen las 3 capas arquitectónicas o deroguen la prohibición
    de selectores en steps.
  - **MINOR**: Incorporación de nuevas capas opcionales, integración de nuevas herramientas de reporte,
    o ampliación sustancial de guías.
  - **PATCH**: Correcciones de formato, tipográficas, mejoras de redacción o aclaraciones no normativas.
- **Verificación de Cumplimiento**: Toda revisión de Pull Request debe auditar activamente:
  1. Ausencia absoluta de selectores y llamadas `page.*` dentro de `src/steps/`.
  2. Pertenencia estricta de nuevos archivos a una de las tres capas correspondientes.
  3. Correcta herencia de `BasePage` en cualquier nuevo Page Object.

**Version**: 1.0.0 | **Ratified**: 2026-12-09 | **Last Amended**: 2026-12-09
