import { Page } from '@playwright/test';

/**
 * MileApp Authentication and Navigation Helper
 * Mimics natural user behavior after login
 */
export class MileAuth {
  constructor(private page: Page) {}

  /**
   * Perform login with natural human-like timing
   */
  async login(): Promise<boolean> {
    const baseUrl = process.env.BASE_URL || 'http://localhost:8080';
    const email = process.env.TEST_EMAIL || 'dayat.tur@paket.id';
    const password = process.env.TEST_PASSWORD || 'Password1@';

    console.log('🔐 Starting natural login flow...');
    
    // Go to login page
    await this.page.goto(`${baseUrl}/login`);
    await this.page.waitForLoadState('domcontentloaded');
    
    // Wait a bit for page to fully load (natural user behavior)
    await this.page.waitForTimeout(1000);
    
    // Check if already logged in
    if (await this.isAuthenticated()) {
      console.log('✅ Already authenticated');
      return true;
    }

    try {
      // Fill login form naturally
      console.log('📝 Filling credentials naturally...');
      
      // Find and fill email field
      const emailInput = this.page.locator('input[type="email"], input[name="email"], input[placeholder*="email" i]').first();
      await emailInput.waitFor({ state: 'visible', timeout: 8000 });
      
      // Type like a human
      await emailInput.click();
      await this.page.waitForTimeout(200);
      await emailInput.fill(email);
      console.log(`📧 Email: ${email}`);
      
      // Natural pause between fields
      await this.page.waitForTimeout(300);
      
      // Find and fill password field
      const passwordInput = this.page.locator('input[type="password"], input[name="password"], input[placeholder*="password" i]').first();
      await passwordInput.click();
      await this.page.waitForTimeout(200);
      await passwordInput.fill(password);
      console.log('🔑 Password filled');
      
      // Natural pause before submit
      await this.page.waitForTimeout(500);
      
      // Submit naturally - try Enter key first (most common user behavior)
      console.log('⏎ Submitting naturally with Enter...');
      await passwordInput.press('Enter');
      
      // Wait for initial response (shorter timeout)
      await this.page.waitForTimeout(2000);
      
      // If still on login page, try button click
      const currentUrl = this.page.url();
      if (currentUrl.includes('/login')) {
        console.log('🔄 Still on login, trying button click...');
        const submitButton = this.page.locator('button[type="submit"], button:has-text("Sign in"), button:has-text("Login")').first();
        if (await submitButton.isVisible({ timeout: 3000 })) {
          await submitButton.click();
          await this.page.waitForTimeout(2000);
        }
      }
      
      // Check for successful login with more flexible approach
      console.log('🔍 Checking login success...');
      
      // Wait for navigation away from login (flexible timeout)
      const loginSuccess = await Promise.race([
        this.page.waitForURL('**/tasks/**', { timeout: 8000 }).then(() => true),
        this.page.waitForURL(/\/(dashboard|home|main)/, { timeout: 8000 }).then(() => true),
        this.page.waitForTimeout(8000).then(() => false)
      ]);
      
      // Double check authentication status
      await this.page.waitForTimeout(1000);
      const isAuth = await this.isAuthenticated();
      
      if (isAuth || loginSuccess) {
        console.log('✅ Login successful!');
        await this.waitForAppReady();
        return true;
      }
      
      console.log('❌ Login failed - still on login page or not authenticated');
      return false;
      
    } catch (error) {
      console.error('❌ Login error:', error.message);
      return false;
    }
  }

  /**
   * Check if user is authenticated
   */
  async isAuthenticated(): Promise<boolean> {
    const currentUrl = this.page.url();
    
    // Check if on protected routes (not login page)
    if (!currentUrl.includes('/login') && 
        !currentUrl.includes('/register') && 
        !currentUrl.includes('/forgot')) {
      
      // Check for authenticated UI elements
      const sidebar = await this.page.locator('#sidenav-main, .navbar-vertical').isVisible().catch(() => false);
      const navbar = await this.page.locator('.navbar-top, .navbar-horizontal').isVisible().catch(() => false);
      
      return sidebar || navbar;
    }
    
    return false;
  }

  /**
   * Wait for app to be fully loaded after login (natural timing)
   */
  async waitForAppReady(): Promise<void> {
    console.log('⏳ Waiting for app to be ready...');
    
    // Wait for main navigation elements with shorter timeout
    const sidebarVisible = await this.page.waitForSelector('#sidenav-main, .navbar-vertical', { 
      state: 'visible',
      timeout: 3000 
    }).catch(() => false);
    
    if (sidebarVisible) {
      console.log('✅ Sidebar loaded');
    }
    
    // Wait for any loading indicators to disappear (shorter timeout)
    await this.page.waitForSelector('.loading, .spinner, .loader', { 
      state: 'hidden',
      timeout: 2000 
    }).catch(() => {}); // Ignore if no loading indicators
    
    // Natural pause for UI stabilization
    await this.page.waitForTimeout(800);
    
    console.log('✅ App ready');
  }

  /**
   * Navigate to specific module with authentication check
   */
  async navigateToModule(path: string): Promise<void> {
    console.log(`📍 Navigating to: ${path}`);
    
    // Ensure authenticated first
    if (!await this.isAuthenticated()) {
      console.log('🔐 Not authenticated, logging in first...');
      await this.login();
    }
    
    // Navigate to path
    const baseUrl = process.env.BASE_URL || 'http://localhost:8080';
    await this.page.goto(`${baseUrl}${path}`);
    await this.page.waitForLoadState('networkidle');
    
    // Check if redirected to login (session expired)
    if (this.page.url().includes('/login')) {
      console.log('🔄 Session expired, re-authenticating...');
      await this.login();
      await this.page.goto(`${baseUrl}${path}`);
      await this.page.waitForLoadState('networkidle');
    }
    
    await this.waitForAppReady();
  }
}