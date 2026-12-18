import { Page } from '@playwright/test';
import { BaseActions } from './BaseActions';
import { LoginPO } from '../pages/LoginPO';

/**
 * Capa 2: Actions
 * Orquesta acciones sobre LoginPO mediante BaseActions y getters del PO.
 */
export class LoginActions extends BaseActions {
  private readonly lo
  

  inPO: LoginPO;

  constructor(page: Page) {
    super(page);
    this.loginPO = new LoginPO(page);
  }

  getLoginPO(): LoginPO {
    return this.loginPO;
  }

  async gotoLoginPage(): Promise<void> {
    await this.navigate('https://the-internet.herokuapp.com/login');
  }

  async login(username: string, password: string): Promise<void> {
    await this.fill(this.loginPO.getUsernameInput(), username);
    await this.fill(this.loginPO.getPasswordInput(), password);
    await this.click(this.loginPO.getSubmitButton());
  }

  async getFlashAlertText(): Promise<string> {
    return await this.getText(this.loginPO.getFlashMessage());
  }

  async isLogoutButtonVisible(): Promise<boolean> {
    return await this.isVisible(this.loginPO.getLogoutButton());
  }

  async logout(): Promise<void> {
    await this.click(this.loginPO.getLogoutButton());
  }
}
