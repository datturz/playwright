import { Page, BrowserContext } from '@playwright/test';

export interface AuthCredentials {
  email: string;
  password: string;
}

export class AuthSetup {
  constructor(private page: Page) {}

  /**
   * Login to MileApp with provided credentials
   */
  async login(credentials?: AuthCredentials): Promise<void> {
    const email = credentials?.email || process.env.TEST_EMAIL || 'test@example.com';
    const password = credentials?.password || process.env.TEST_PASSWORD || 'password123';
    const baseUrl = process.env.BASE_URL || 'http://localhost:8080';

    console.log(`🔐 Attempting login with email: ${email}`);

    // Go to login page
    await this.page.goto(`${baseUrl}/login`);
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(2000); // Wait for page to fully load

    // Check if already logged in by looking for dashboard or sidebar
    const isLoggedIn = await this.isAuthenticated();
    if (isLoggedIn) {
      console.log('✅ Already authenticated');
      return;
    }

    // Fill login form - using common selectors that should work
    const emailSelectors = [
      'input[type="email"]',
      'input[name="email"]', 
      '#email',
      '.email-input',
      'input[placeholder*="email" i]'
    ];

    const passwordSelectors = [
      'input[type="password"]',
      'input[name="password"]',
      '#password',
      '.password-input',
      'input[placeholder*="password" i]'
    ];

    const submitSelectors = [
      'button[type="submit"]',
      'button:has-text("Login")',
      'button:has-text("Sign in")',
      'button:has-text("Log in")',
      '.login-button',
      '.btn-login'
    ];

    try {
      // Try to find and fill email field
      let emailFilled = false;
      for (const selector of emailSelectors) {
        const emailField = this.page.locator(selector).first();
        if (await emailField.isVisible({ timeout: 2000 }).catch(() => false)) {
          await emailField.fill(email);
          emailFilled = true;
          console.log(`✅ Email filled using selector: ${selector}`);
          break;
        }
      }

      if (!emailFilled) {
        throw new Error('Email field not found with any selector');
      }

      // Try to find and fill password field  
      let passwordFilled = false;
      for (const selector of passwordSelectors) {
        const passwordField = this.page.locator(selector).first();
        if (await passwordField.isVisible({ timeout: 2000 }).catch(() => false)) {
          await passwordField.fill(password);
          passwordFilled = true;
          console.log(`✅ Password filled using selector: ${selector}`);
          break;
        }
      }

      if (!passwordFilled) {
        throw new Error('Password field not found with any selector');
      }

      // Try to find and click submit button
      let submitted = false;
      for (const selector of submitSelectors) {
        const submitButton = this.page.locator(selector).first();
        if (await submitButton.isVisible({ timeout: 2000 }).catch(() => false)) {
          await submitButton.click();
          submitted = true;
          console.log(`✅ Login submitted using selector: ${selector}`);
          break;
        }
      }

      if (!submitted) {
        throw new Error('Submit button not found with any selector');
      }

      // Wait for login response and navigation - API takes ~2 seconds
      console.log('🔄 Waiting for login API response...');
      
      let authenticated = false;
      let attempts = 0;
      const maxAttempts = 15; // 15 seconds total wait time
      
      while (!authenticated && attempts < maxAttempts) {
        await this.page.waitForTimeout(1000);
        attempts++;
        
        const currentUrl = this.page.url();
        
        // Check if we navigated away from login
        if (!currentUrl.includes('/login') && !currentUrl.includes('/signin') && !currentUrl.includes('/auth')) {
          authenticated = true;
          console.log(`✅ Login successful after ${attempts} seconds - navigated to: ${currentUrl}`);
          break;
        }
        
        // Check for error messages
        const hasError = await this.page.locator('.alert-danger, .error-message, .text-danger, .invalid-feedback').isVisible().catch(() => false);
        if (hasError) {
          const errorText = await this.page.locator('.alert-danger, .error-message, .text-danger, .invalid-feedback').first().textContent();
          throw new Error(`Login failed with error: ${errorText}`);
        }
        
        if (attempts === 5) {
          console.log('⏳ Still waiting for login response (API can take up to 2-3 seconds)...');
        }
      }
      
      if (!authenticated) {
        // Final check - maybe login worked but navigation is slow
        const finalUrl = this.page.url();
        if (finalUrl.includes('/login')) {
          throw new Error('Login timed out - still on login page after 15 seconds');
        } else {
          console.log('✅ Login successful (delayed navigation) - at:', finalUrl);
          authenticated = true;
        }
      }

    } catch (error) {
      console.error('❌ Login failed:', error);
      
      // Take screenshot of login page for debugging
      await this.page.screenshot({ 
        path: 'screenshots/login-failed.png',
        fullPage: true 
      });
      
      throw error;
    }
  }

  /**
   * Check if user is already authenticated
   */
  async isAuthenticated(): Promise<boolean> {
    try {
      // Check for MileApp specific authenticated page indicators
      const authIndicators = [
        '.navbar-vertical',
        '#sidenav-main',
        '.sidebar',
        '.nav-sidebar', 
        '.sidenav',
        '[data-testid="dashboard"]',
        '.user-menu',
        '.navbar-brand img'
      ];

      for (const selector of authIndicators) {
        if (await this.page.locator(selector).isVisible({ timeout: 2000 }).catch(() => false)) {
          return true;
        }
      }

      // Check URL patterns that indicate authenticated state
      const currentUrl = this.page.url();
      const authenticatedPatterns = [/dashboard/, /tasks/, /setting/, /route/, /flow/, /data/, /billing/];
      
      // If URL indicates authenticated state, return true
      if (authenticatedPatterns.some(pattern => pattern.test(currentUrl))) {
        return true;
      }
      
      // Additional check: if not on login page, assume authenticated
      if (!currentUrl.includes('/login') && !currentUrl.includes('/signin') && !currentUrl.includes('/auth')) {
        return true;
      }
      
      return false;
      
    } catch (error) {
      console.warn('Auth check failed:', error);
      return false;
    }
  }

  /**
   * Logout from the application
   */
  async logout(): Promise<void> {
    try {
      // Look for logout button/link
      const logoutSelectors = [
        'button:has-text("Logout")',
        'a:has-text("Logout")', 
        'button:has-text("Sign out")',
        'a:has-text("Sign out")',
        '.logout-btn',
        '.btn-logout'
      ];

      for (const selector of logoutSelectors) {
        const logoutButton = this.page.locator(selector).first();
        if (await logoutButton.isVisible({ timeout: 2000 }).catch(() => false)) {
          await logoutButton.click();
          console.log('✅ Logout successful');
          return;
        }
      }

      // If no logout button found, clear storage and go to login
      await this.page.evaluate(() => {
        localStorage.clear();
        sessionStorage.clear();
      });
      
      const baseUrl = process.env.BASE_URL || 'http://localhost:8080';
      await this.page.goto(`${baseUrl}/login`);
      console.log('✅ Cleared storage and redirected to login');

    } catch (error) {
      console.error('❌ Logout failed:', error);
    }
  }

  /**
   * Save authentication state to reuse across tests
   */
  async saveAuthState(context: BrowserContext, path: string = './auth-state.json'): Promise<void> {
    await context.storageState({ path });
    console.log(`✅ Auth state saved to ${path}`);
  }

  /**
   * Load authentication state
   */
  static async loadAuthState(path: string = './auth-state.json'): Promise<any> {
    try {
      const fs = await import('fs');
      if (fs.existsSync(path)) {
        return JSON.parse(fs.readFileSync(path, 'utf-8'));
      }
    } catch (error) {
      console.warn('Could not load auth state:', error);
    }
    return null;
  }
}