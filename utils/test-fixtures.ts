import { test as base, expect, Page, BrowserContext } from '@playwright/test';

// Custom fixture that ensures clean browser context and handles login
type TestFixtures = {
  authenticatedPage: Page;
  cleanPage: Page;
};

export const test = base.extend<TestFixtures>({
  // Clean page fixture - always starts fresh
  cleanPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      // Force new context with no stored state
      storageState: undefined,
      // Clear any existing storage
      ignoreHTTPSErrors: true,
      bypassCSP: true,
    });
    
    const page = await context.newPage();
    
    // Clear any existing storage/cookies
    await context.clearCookies();
    await context.clearPermissions();
    
    await use(page);
    await context.close();
  },

  // Authenticated page fixture - handles login automatically
  authenticatedPage: async ({ browser }, use) => {
    const context = await browser.newContext({
      storageState: undefined,
      ignoreHTTPSErrors: true,
      bypassCSP: true,
    });
    
    const page = await context.newPage();
    
    // Clear any existing storage/cookies
    await context.clearCookies();
    await context.clearPermissions();
    
    // Navigate to app and login if needed
    await page.goto(process.env.BASE_URL || 'http://localhost:8080');
    
    if (page.url().includes('/login')) {
      console.log('🔐 Authenticating page...');
      
      // Wait for login form to be ready
      await page.waitForSelector('input[placeholder*="email" i]', { state: 'visible' });
      
      // Fill and submit login
      await page.fill('input[placeholder*="email" i]', process.env.TEST_EMAIL || 'dayat.tur@paket.id');
      await page.fill('input[type="password"]', process.env.TEST_PASSWORD || 'Password1@');
      await page.click('button:has-text("Sign in")');
      
      // Wait for authentication (API takes ~2-3 seconds)
      let authenticated = false;
      for (let i = 0; i < 15 && !authenticated; i++) {
        await page.waitForTimeout(1000);
        const currentUrl = page.url();
        if (!currentUrl.includes('/login')) {
          authenticated = true;
          console.log(`✅ Authentication completed after ${i + 1} seconds`);
          break;
        }
      }
      
      if (!authenticated) {
        throw new Error('Authentication failed - timed out after 15 seconds');
      }
      
      // Wait for page to fully load
      await page.waitForLoadState('networkidle');
    }
    
    await use(page);
    await context.close();
  }
});

export { expect };

// Helper functions for common test patterns
export class TestHelpers {
  static async loginIfNeeded(page: Page): Promise<void> {
    if (page.url().includes('/login')) {
      await page.fill('input[placeholder*="email" i]', process.env.TEST_EMAIL || 'dayat.tur@paket.id');
      await page.fill('input[type="password"]', process.env.TEST_PASSWORD || 'Password1@');
      await page.click('button:has-text("Sign in")');
      
      // Wait for navigation
      let authenticated = false;
      for (let i = 0; i < 15 && !authenticated; i++) {
        await page.waitForTimeout(1000);
        if (!page.url().includes('/login')) {
          authenticated = true;
          break;
        }
      }
      
      if (!authenticated) {
        throw new Error('Login failed');
      }
    }
  }
  
  static async navigateToPluginList(page: Page): Promise<void> {
    // Navigate to settings
    await page.goto(process.env.BASE_URL + '/setting/user' || 'http://localhost:8080/setting/user');
    await page.waitForLoadState('networkidle');
    
    // Click Lainnya (More) button
    const lainnyaButton = page.locator('button:has-text("Lainnya")').first();
    if (await lainnyaButton.isVisible()) {
      await lainnyaButton.click();
      await page.waitForTimeout(500);
      
      // Click Daftar Addons
      const addonsMenuItem = page.locator('[role="menuitem"]:has-text("Daftar Addons")').first();
      await addonsMenuItem.click();
      
      // Wait for navigation
      await page.waitForURL('**/setting/addons-list');
    }
  }
  
  static async clearBrowserData(page: Page): Promise<void> {
    // Clear all browser storage
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    
    // Clear cookies
    const context = page.context();
    await context.clearCookies();
  }
}