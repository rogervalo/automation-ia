# Data Model & Entity Specifications: End-to-End User Authentication Flow

## Domain Entities

### 1. User Credentials (`UserCredentials`)
Represents the credentials supplied during an authentication attempt.

| Field | Type | Description | Constraints |
|---|---|---|---|
| `username` | `string` | The account identifier submitted in the login form | Cannot be undefined; standard demo valid value is `"tomsmith"` |
| `password` | `string` | The secret key submitted in the login form | Cannot be undefined; standard demo valid value is `"SuperSecretPassword!"` |
| `type` | `'valid' \| 'invalid_user' \| 'invalid_pass'` | Classification of credential scenario | Evaluated against target authorization rules |

### 2. Authentication State (`AuthState`)
Represents the status of the web session following an authentication action.

| State | URL Route | Trigger Action | Visible Banner Text |
|---|---|---|---|
| `UNAUTHENTICATED` | `/login` | Initial navigation or logout | Empty or logout confirmation |
| `AUTHENTICATED` | `/secure` | Submit valid credentials | `"You logged into a secure area!"` |
| `REJECTED_USER` | `/login` | Submit unrecognized username | `"Your username is invalid!"` |
| `REJECTED_PASSWORD` | `/login` | Submit incorrect password for valid user | `"Your password is invalid!"` |

---

## Technical & Runtime Models

### 3. CustomWorld Context (`CustomWorld`)
Cucumber execution context attached to `this` during step execution.

```typescript
export interface ICustomWorld {
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;
  loginActions?: LoginActions;
  attach: (data: string | Buffer, mediaType: string) => void | Promise<void>;
}
```

### 4. Page Object Model (`LoginPO`)
Encapsulates DOM locators as private Playwright `Locator` instances with getters and setters.

| Locator Field | Target Selector | Getter Method | Description |
|---|---|---|---|
| `private usernameInput` | `#username` | `getUsernameInput(): Locator` | User name text input |
| `private passwordInput` | `#password` | `getPasswordInput(): Locator` | Password input field |
| `private submitButton` | `button[type="submit"]` | `getSubmitButton(): Locator` | Form submission button |
| `private flashMessage` | `#flash` | `getFlashMessage(): Locator` | Status notification banner |
| `private logoutButton` | `a[href="/logout"]` | `getLogoutButton(): Locator` | Secure area logout anchor |

### 5. Actions Model (`LoginActions`)
Interacts with `LoginPO` getters and delegates DOM actions through `BaseActions`.

| Method | Parameters | Return Type | Description |
|---|---|---|---|
| `gotoLoginPage()` | none | `Promise<void>` | Navigates to `https://the-internet.herokuapp.com/login` |
| `login(username, password)` | `string, string` | `Promise<void>` | Fills username, password and clicks submit |
| `getFlashAlertText()` | none | `Promise<string>` | Retrieves text content from flash banner |
| `isLogoutButtonVisible()` | none | `Promise<boolean>` | Checks visibility of logout button |
| `logout()` | none | `Promise<void>` | Clicks logout button |
