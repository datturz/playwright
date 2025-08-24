import { Page } from '@playwright/test';

export class SimpleAuth {
  constructor(private page: Page) {}

  /**
   * Quick login check - if on login page, perform login, otherwise continue
   */
  async ensureAuthenticated(): Promise<boolean> {
    const currentUrl = this.page.url();
    
    // If not on login page, assume already authenticated
    if (!currentUrl.includes('/login')) {
      console.log('✅ Already authenticated (not on login page)');
      return true;
    }

    console.log('🔐 Login page detected, attempting authentication...');
    return await this.performLogin();
  }

  /**
   * Perform login with environment credentials
   */
  private async performLogin(): Promise<boolean> {
    const email = process.env.TEST_EMAIL || 'test@example.com';
    const password = process.env.TEST_PASSWORD || 'password';

    try {
      // Fill credentials quickly
      await this.page.fill('input[type="email"], input[placeholder*="email" i]', email);
      await this.page.fill('input[type="password"]', password);
      
      // Multiple submit strategies for maximum reliability
      console.log('🔑 Strategy 1: Enter key on password field...');
      await this.page.press('input[type="password"]', 'Enter');
      
      // Quick check - wait max 5 seconds
      for (let i = 0; i < 10; i++) {
        await this.page.waitForTimeout(500);
        if (!this.page.url().includes('/login')) {
          console.log('✅ Login successful');
          return true;
        }
      }
      
      // Strategy 2: Force button click if Enter didn't work
      console.log('🔄 Strategy 2: Force button click...');
      try {
        await this.page.click('button[type="submit"], button:has-text("Sign in")', { force: true });
        for (let i = 0; i < 6; i++) {
          await this.page.waitForTimeout(500);
          if (!this.page.url().includes('/login')) {
            console.log('✅ Login successful via button click');
            return true;
          }
        }
      } catch (buttonError) {
        console.log('⚠️ Button click failed:', buttonError.message);
      }
      
      // Strategy 3: Try keyboard navigation and Enter
      console.log('🔄 Strategy 3: Tab navigation + Enter...');
      try {
        await this.page.press('input[type="password"]', 'Tab');
        await this.page.press('body', 'Enter');
        for (let i = 0; i < 6; i++) {
          await this.page.waitForTimeout(500);
          if (!this.page.url().includes('/login')) {
            console.log('✅ Login successful via keyboard navigation');
            return true;
          }
        }
      } catch (navError) {
        console.log('⚠️ Keyboard navigation failed:', navError.message);
      }
      
      console.log('⚠️ Login may have failed, but continuing test');
      return false;
    } catch (error) {
      console.log('⚠️ Login error:', error.message);
      return false;
    }
  }

  /**
   * Navigate to a page with authentication check
   */
  async navigateWithAuth(path: string): Promise<void> {
    const baseUrl = process.env.BASE_URL || 'http://localhost:8080';
    
    // Go to the target page
    await this.page.goto(`${baseUrl}${path}`);
    await this.page.waitForLoadState('networkidle');
    
    // Check if redirected to login
    await this.ensureAuthenticated();
    
    // If we were on login and now not, go back to original path
    if (!this.page.url().includes(path)) {
      await this.page.goto(`${baseUrl}${path}`);
      await this.page.waitForLoadState('networkidle');
    }
  }
}