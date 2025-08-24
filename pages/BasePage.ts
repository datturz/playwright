import { Page, Locator, expect } from '@playwright/test';
import { Logger } from '../utils/Logger';
import { TestDataManager } from '../utils/TestDataManager';

/**
 * Base Page Object Model class
 * Contains common functionality shared across all pages
 */
export abstract class BasePage {
  protected page: Page;
  protected logger: Logger;
  protected testData: TestDataManager;
  
  // Common locators
  protected loadingSpinner: Locator;
  protected errorMessage: Locator;
  protected successMessage: Locator;
  protected confirmButton: Locator;
  protected cancelButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.logger = Logger.getInstance();
    this.testData = TestDataManager.getInstance();
    
    // Initialize common locators
    this.loadingSpinner = page.locator('[data-testid="loading-spinner"], .spinner, .loading');
    this.errorMessage = page.locator('[data-testid="error-message"], .alert-danger, .error');
    this.successMessage = page.locator('[data-testid="success-message"], .alert-success, .success');
    this.confirmButton = page.locator('button:has-text("Confirm"), button:has-text("Ya"), button:has-text("OK")');
    this.cancelButton = page.locator('button:has-text("Cancel"), button:has-text("Batal"), button:has-text("No")');
  }

  /**
   * Navigate to a specific URL
   */
  async navigateTo(url: string): Promise<void> {
    this.logger.info(`Navigating to: ${url}`);
    await this.page.goto(url, { waitUntil: 'networkidle' });
    await this.waitForPageLoad();
  }

  /**
   * Wait for page to load completely
   */
  async waitForPageLoad(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
    await this.waitForLoadingToComplete();
  }

  /**
   * Wait for loading spinner to disappear
   */
  async waitForLoadingToComplete(): Promise<void> {
    try {
      await this.loadingSpinner.waitFor({ state: 'hidden', timeout: 10000 });
    } catch (error) {
      // If no loading spinner found, continue
      this.logger.debug('No loading spinner found or already hidden');
    }
  }

  /**
   * Take screenshot with timestamp
   */
  async takeScreenshot(name: string): Promise<Buffer> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const screenshotName = `${name}_${timestamp}.png`;
    
    this.logger.info(`Taking screenshot: ${screenshotName}`);
    const screenshot = await this.page.screenshot({ 
      path: `screenshots/${screenshotName}`,
      fullPage: true 
    });
    
    return screenshot;
  }

  /**
   * Wait for element to be visible and clickable
   */
  async waitForElement(locator: Locator, timeout: number = 30000): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
    await locator.waitFor({ state: 'attached', timeout });
  }

  /**
   * Safe click with retry mechanism
   */
  async safeClick(locator: Locator, options?: { timeout?: number; retries?: number }): Promise<void> {
    const timeout = options?.timeout || 10000;
    const retries = options?.retries || 3;
    
    for (let i = 0; i < retries; i++) {
      try {
        await this.waitForElement(locator, timeout);
        await locator.click({ timeout });
        this.logger.debug(`Successfully clicked element on attempt ${i + 1}`);
        return;
      } catch (error) {
        this.logger.warn(`Click attempt ${i + 1} failed: ${error}`);
        if (i === retries - 1) {
          throw error;
        }
        await this.page.waitForTimeout(1000);
      }
    }
  }

  /**
   * Safe type with clear first
   */
  async safeType(locator: Locator, text: string, options?: { timeout?: number }): Promise<void> {
    const timeout = options?.timeout || 10000;
    
    await this.waitForElement(locator, timeout);
    await locator.click({ timeout });
    await locator.fill('');
    await locator.fill(text);
    
    // Verify text was entered correctly
    const value = await locator.inputValue();
    if (value !== text) {
      this.logger.warn(`Text verification failed. Expected: ${text}, Got: ${value}`);
      throw new Error(`Failed to enter text correctly. Expected: ${text}, Got: ${value}`);
    }
  }

  /**
   * Wait for success message and verify
   */
  async waitForSuccessMessage(expectedText?: string): Promise<void> {
    await this.successMessage.waitFor({ state: 'visible', timeout: 10000 });
    
    if (expectedText) {
      await expect(this.successMessage).toContainText(expectedText);
    }
    
    this.logger.info('Success message appeared');
  }

  /**
   * Wait for error message and get text
   */
  async waitForErrorMessage(): Promise<string> {
    await this.errorMessage.waitFor({ state: 'visible', timeout: 10000 });
    const errorText = await this.errorMessage.textContent() || '';
    this.logger.warn(`Error message appeared: ${errorText}`);
    return errorText;
  }

  /**
   * Switch language
   */
  async switchLanguage(language: string): Promise<void> {
    this.logger.info(`Switching language to: ${language}`);
    
    const languageSelector = this.page.locator('[data-testid="language-selector"], .language-selector');
    await this.safeClick(languageSelector);
    
    const languageOption = this.page.locator(`[data-value="${language}"], [value="${language}"]`);
    await this.safeClick(languageOption);
    
    // Wait for language change to take effect
    await this.page.waitForTimeout(2000);
    await this.waitForPageLoad();
  }

  /**
   * Verify page title
   */
  async verifyPageTitle(expectedTitle: string): Promise<void> {
    const title = await this.page.title();
    expect(title).toContain(expectedTitle);
    this.logger.info(`Page title verified: ${title}`);
  }

  /**
   * Verify current URL
   */
  async verifyCurrentUrl(expectedPath: string): Promise<void> {
    const currentUrl = this.page.url();
    expect(currentUrl).toContain(expectedPath);
    this.logger.info(`Current URL verified: ${currentUrl}`);
  }

  /**
   * Scroll element into view
   */
  async scrollIntoView(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
    await this.page.waitForTimeout(500); // Small delay for smooth scroll
  }

  /**
   * Confirm dialog if appears
   */
  async handleConfirmDialog(): Promise<void> {
    try {
      await this.confirmButton.waitFor({ state: 'visible', timeout: 5000 });
      await this.safeClick(this.confirmButton);
      this.logger.info('Confirmation dialog handled');
    } catch (error) {
      // No confirmation dialog appeared
      this.logger.debug('No confirmation dialog found');
    }
  }

  /**
   * Get page URL
   */
  getUrl(): string {
    return this.page.url();
  }

  /**
   * Refresh page
   */
  async refresh(): Promise<void> {
    await this.page.reload({ waitUntil: 'networkidle' });
    await this.waitForPageLoad();
  }

  /**
   * Go back in browser history
   */
  async goBack(): Promise<void> {
    await this.page.goBack({ waitUntil: 'networkidle' });
    await this.waitForPageLoad();
  }
}