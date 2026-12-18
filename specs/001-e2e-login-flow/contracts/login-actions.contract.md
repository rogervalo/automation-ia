# Interface Contract: Actions & Page Objects Architecture

## Purpose
Define the exact contracts and method signatures for:
1. `src/pages/LoginPO.ts` (Capa 3: Page Objects)
2. `src/actions/BaseActions.ts` and `src/actions/LoginActions.ts` (Capa 2: Actions)

---

## 1. Capa 3: Page Object Contract (`src/pages/LoginPO.ts`)

```typescript
import { Page, Locator } from '@playwright/test';

export class LoginPO {
  private readonly page: Page;
  private usernameInput: Locator;
  private passwordInput: Locator;
  private submitButton: Locator;
  private flashMessage: Locator;
  private logoutButton: Locator;

  constructor(page: Page);

  // Getters
  getUsernameInput(): Locator;
  getPasswordInput(): Locator;
  getSubmitButton(): Locator;
  getFlashMessage(): Locator;
  getLogoutButton(): Locator;

  // Setters
  setUsernameInput(locator: Locator): void;
  setPasswordInput(locator: Locator): void;
  setSubmitButton(locator: Locator): void;
  setFlashMessage(locator: Locator): void;
  setLogoutButton(locator: Locator): void;
}
```

---

## 2. Capa 2: Base Actions Contract (`src/actions/BaseActions.ts`)

```typescript
import { Page, Locator } from '@playwright/test';

export abstract class BaseActions {
  protected readonly page: Page;

  constructor(page: Page);

  navigate(url: string): Promise<void>;
  click(locator: Locator): Promise<void>;
  fill(locator: Locator, text: string): Promise<void>;
  getText(locator: Locator): Promise<string>;
  isVisible(locator: Locator): Promise<boolean>;
  getCurrentUrl(): string;
}
```

---

## 3. Capa 2: Login Actions Contract (`src/actions/LoginActions.ts`)

```typescript
import { Page } from '@playwright/test';
import { BaseActions } from './BaseActions';
import { LoginPO } from '../pages/LoginPO';

export class LoginActions extends BaseActions {
  private readonly loginPO: LoginPO;

  constructor(page: Page);

  gotoLoginPage(): Promise<void>;
  login(username: string, password: string): Promise<void>;
  getFlashAlertText(): Promise<string>;
  logout(): Promise<void>;
  isLogoutButtonVisible(): Promise<boolean>;
  getLoginPO(): LoginPO;
}
```
