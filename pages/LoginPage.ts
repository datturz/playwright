import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Login Page Object Model
 * Handles all authentication-related interactions
 */
export class LoginPage extends BasePage {
  // Page elements
  private emailInput: Locator;
  private passwordInput: Locator;
  private loginButton: Locator;
  private forgotPasswordLink: Locator;
  private rememberMeCheckbox: Locator;
  private loginErrorMessage: Locator;
  private languageSelector: Locator;

  constructor(page: Page) {
    super(page);
    
    // Initialize locators with multiple fallback selectors
    this.emailInput = page.locator('input[name="email"], input[type="email"], #email, input[placeholder*="email" i]').first();
    this.passwordInput = page.locator('input[name="password"], input[type="password"], #password, input[placeholder*="password" i]').first();
    this.loginButton = page.locator('button[type="submit"], button:has-text("Login"), button:has-text("Sign in"), button:has-text("Masuk"), .btn-login').first();
    this.forgotPasswordLink = page.locator('a:has-text("Forgot"), a:has-text("Lupa"), a:has-text("Forgot Password")').first();
    this.rememberMeCheckbox = page.locator('input[type="checkbox"][name*="remember"], .remember-me input[type="checkbox"]').first();
    this.loginErrorMessage = page.locator('.alert-danger, .error-message, [data-testid="login-error"], .text-danger').first();
    this.languageSelector = page.locator('[data-testid="language-selector"], .language-selector').first();
  }

  /**
   * Navigate to login page
   */
  async goto(): Promise<void> {
    const baseUrl = process.env.BASE_URL || 'http://localhost:8080';
    await this.navigateTo(`${baseUrl}/login`);
    await this.waitForLoginPageLoad();
  }

  /**
   * Wait for login page to load completely
   */
  async waitForLoginPageLoad(): Promise<void> {
    await this.waitForPageLoad();
    await this.waitForElement(this.emailInput);
    await this.waitForElement(this.passwordInput);
    await this.waitForElement(this.loginButton);
    
    this.logger.info('Login page loaded successfully');
  }

  /**
   * Login with credentials
   */
  async login(email: string, password: string, rememberMe: boolean = false): Promise<void> {
    this.logger.info(`Attempting login with email: ${email}`);
    
    // Take screenshot before login
    await this.takeScreenshot('before_login');
    
    // Fill credentials
    await this.safeType(this.emailInput, email);
    await this.safeType(this.passwordInput, password);
    
    // Handle remember me checkbox
    if (rememberMe) {
      await this.safeClick(this.rememberMeCheckbox);
    }
    
    // Take screenshot before clicking login
    await this.takeScreenshot('login_form_filled');
    
    // Click login button
    await this.safeClick(this.loginButton);
    
    // Wait for navigation or error
    await Promise.race([
      this.page.waitForURL('**/dashboard', { timeout: 30000 }),
      this.page.waitForURL('**/home', { timeout: 30000 }),
      this.loginErrorMessage.waitFor({ state: 'visible', timeout: 10000 })
    ]);
    
    // Check if login was successful
    const currentUrl = this.page.url();
    if (currentUrl.includes('/login')) {
      // Still on login page, check for error
      if (await this.loginErrorMessage.isVisible()) {
        const errorText = await this.loginErrorMessage.textContent();
        this.logger.error(`Login failed with error: ${errorText}`);
        await this.takeScreenshot('login_failed');
        throw new Error(`Login failed: ${errorText}`);
      }
    }
    
    this.logger.info('Login successful');
    await this.takeScreenshot('login_successful');
    await this.waitForPageLoad();
  }

  /**
   * Login with default test user
   */
  async loginWithTestUser(): Promise<void> {
    const email = process.env.TEST_USER_EMAIL || 'qa@mileapp.com';
    const password = process.env.TEST_USER_PASSWORD || 'TestPassword123!';
    
    await this.login(email, password);
  }

  /**
   * Login with admin user
   */
  async loginWithAdminUser(): Promise<void> {
    const email = process.env.ADMIN_USER_EMAIL || 'admin@mileapp.com';
    const password = process.env.ADMIN_USER_PASSWORD || 'AdminPassword123!';
    
    await this.login(email, password);
  }

  /**
   * Verify login page elements are visible
   */
  async verifyLoginPageElements(): Promise<void> {
    this.logger.info('Verifying login page elements');
    
    await expect(this.emailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
    
    // Optional elements (may not be present in all implementations)
    const forgotPasswordVisible = await this.forgotPasswordLink.isVisible();
    const rememberMeVisible = await this.rememberMeCheckbox.isVisible();
    
    this.logger.info(`Login page elements verified. Forgot password: ${forgotPasswordVisible}, Remember me: ${rememberMeVisible}`);
  }

  /**
   * Verify login form validation
   */
  async verifyFormValidation(): Promise<void> {
    this.logger.info('Testing login form validation');
    
    // Test empty form submission
    await this.safeClick(this.loginButton);
    
    // Check for validation messages
    const emailValidation = this.page.locator('input[name="email"]:invalid, .email-error');
    const passwordValidation = this.page.locator('input[name="password"]:invalid, .password-error');
    
    const hasEmailValidation = await emailValidation.isVisible();
    const hasPasswordValidation = await passwordValidation.isVisible();
    
    this.logger.info(`Form validation - Email: ${hasEmailValidation}, Password: ${hasPasswordValidation}`);
  }

  /**
   * Test invalid login
   */
  async testInvalidLogin(): Promise<void> {
    this.logger.info('Testing invalid login credentials');
    
    await this.login('invalid@email.com', 'wrongpassword');
    
    // Should remain on login page with error message
    await expect(this.loginErrorMessage).toBeVisible();
    const errorText = await this.loginErrorMessage.textContent();
    
    this.logger.info(`Invalid login error message: ${errorText}`);
    await this.takeScreenshot('invalid_login_error');
  }

  /**
   * Change language on login page
   */
  async changeLanguage(language: string): Promise<void> {
    await this.switchLanguage(language);
    
    // Verify language change by checking button text
    const loginButtonText = await this.loginButton.textContent();
    this.logger.info(`Login button text after language change: ${loginButtonText}`);
  }

  /**
   * Check if user is already logged in
   */
  async isLoggedIn(): Promise<boolean> {
    const currentUrl = this.page.url();
    return !currentUrl.includes('/login');
  }

  /**
   * Logout if logged in
   */
  async logoutIfLoggedIn(): Promise<void> {
    if (await this.isLoggedIn()) {
      // Try to find logout button or user menu
      const userMenu = this.page.locator('[data-testid="user-menu"], .user-menu, .profile-menu');
      const logoutButton = this.page.locator('button:has-text("Logout"), button:has-text("Keluar"), a:has-text("Logout")');
      
      try {
        if (await userMenu.isVisible()) {
          await this.safeClick(userMenu);
        }
        
        if (await logoutButton.isVisible()) {
          await this.safeClick(logoutButton);
          await this.page.waitForURL('**/login', { timeout: 10000 });
          this.logger.info('Logged out successfully');
        }
      } catch (error) {
        this.logger.warn('Could not logout automatically, may need manual intervention');
      }
    }
  }
}