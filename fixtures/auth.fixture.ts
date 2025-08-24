import { test as base, Page } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { TestDataManager } from '../utils/TestDataManager';
import { Logger } from '../utils/Logger';

/**
 * Authentication fixture for Playwright tests
 * Provides pre-authenticated pages and user management
 */

type AuthFixtures = {
  authenticatedPage: Page;
  adminPage: Page;
  viewerPage: Page;
  loginPage: LoginPage;
  testData: TestDataManager;
  logger: Logger;
};

export const test = base.extend<AuthFixtures>({
  /**
   * Pre-authenticated regular user page
   */
  authenticatedPage: async ({ browser }, use) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginWithTestUser();
    
    await use(page);
    
    await context.close();
  },

  /**
   * Pre-authenticated admin user page
   */
  adminPage: async ({ browser }, use) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginWithAdminUser();
    
    await use(page);
    
    await context.close();
  },

  /**
   * Pre-authenticated viewer user page
   */
  viewerPage: async ({ browser }, use) => {
    const context = await browser.newContext();
    const page = await context.newPage();
    
    const loginPage = new LoginPage(page);
    const testData = TestDataManager.getInstance();
    const viewerCredentials = testData.getTestUserCredentials('viewer');
    
    await loginPage.goto();
    await loginPage.login(viewerCredentials.email, viewerCredentials.password);
    
    await use(page);
    
    await context.close();
  },

  /**
   * Login page instance
   */
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },

  /**
   * Test data manager instance
   */
  testData: async ({}, use) => {
    const testData = TestDataManager.getInstance();
    await use(testData);
  },

  /**
   * Logger instance
   */
  logger: async ({}, use) => {
    const logger = Logger.getInstance();
    await use(logger);
  }
});

export { expect } from '@playwright/test';