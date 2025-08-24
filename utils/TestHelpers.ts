import { Page, Locator, expect } from '@playwright/test';
import { Logger } from './Logger';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Test Helper Utilities
 * Common utility functions for test automation
 */
export class TestHelpers {
  private static logger = Logger.getInstance();

  /**
   * Wait for element to be stable (not moving)
   */
  static async waitForElementStable(locator: Locator, timeout: number = 5000): Promise<void> {
    let previousBox: any = null;
    const startTime = Date.now();

    while (Date.now() - startTime < timeout) {
      try {
        const currentBox = await locator.boundingBox();
        
        if (currentBox && previousBox) {
          // Check if element position is stable
          const positionStable = 
            Math.abs(currentBox.x - previousBox.x) < 1 &&
            Math.abs(currentBox.y - previousBox.y) < 1 &&
            Math.abs(currentBox.width - previousBox.width) < 1 &&
            Math.abs(currentBox.height - previousBox.height) < 1;

          if (positionStable) {
            this.logger.debug('Element position is stable');
            return;
          }
        }

        previousBox = currentBox;
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (error) {
        // Element might not be visible yet
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
    
    this.logger.warn('Element did not stabilize within timeout');
  }

  /**
   * Wait for network to be idle
   */
  static async waitForNetworkIdle(page: Page, timeout: number = 10000): Promise<void> {
    await page.waitForLoadState('networkidle', { timeout });
    this.logger.debug('Network is idle');
  }

  /**
   * Take multiple screenshots for comparison
   */
  static async takeComparisonScreenshots(
    page: Page,
    baseName: string,
    actions: (() => Promise<void>)[]
  ): Promise<string[]> {
    const screenshots: string[] = [];
    
    // Initial screenshot
    const initialPath = await this.takeTimestampedScreenshot(page, `${baseName}_initial`);
    screenshots.push(initialPath);

    // Execute actions and take screenshots
    for (let i = 0; i < actions.length; i++) {
      await actions[i]();
      const actionPath = await this.takeTimestampedScreenshot(page, `${baseName}_action_${i + 1}`);
      screenshots.push(actionPath);
    }

    return screenshots;
  }

  /**
   * Take screenshot with timestamp
   */
  static async takeTimestampedScreenshot(page: Page, name: string): Promise<string> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `${name}_${timestamp}.png`;
    const screenshotsDir = path.resolve(__dirname, '../screenshots');
    
    if (!fs.existsSync(screenshotsDir)) {
      fs.mkdirSync(screenshotsDir, { recursive: true });
    }
    
    const fullPath = path.join(screenshotsDir, fileName);
    await page.screenshot({ path: fullPath, fullPage: true });
    
    this.logger.logScreenshot(fullPath, name);
    return fullPath;
  }

  /**
   * Verify element visibility with retry
   */
  static async verifyElementVisibility(
    locator: Locator,
    shouldBeVisible: boolean = true,
    retries: number = 3,
    retryDelay: number = 1000
  ): Promise<void> {
    for (let i = 0; i < retries; i++) {
      try {
        if (shouldBeVisible) {
          await expect(locator).toBeVisible({ timeout: 5000 });
        } else {
          await expect(locator).toBeHidden({ timeout: 5000 });
        }
        return;
      } catch (error) {
        if (i === retries - 1) {
          throw error;
        }
        this.logger.warn(`Element visibility check failed, retry ${i + 1}/${retries}`);
        await new Promise(resolve => setTimeout(resolve, retryDelay));
      }
    }
  }

  /**
   * Verify text content with localization support
   */
  static async verifyTextContent(
    locator: Locator,
    expectedText: string | string[],
    options: { exact?: boolean; timeout?: number } = {}
  ): Promise<void> {
    const { exact = false, timeout = 10000 } = options;
    
    const actualText = await locator.textContent({ timeout });
    const expectedTexts = Array.isArray(expectedText) ? expectedText : [expectedText];
    
    const matches = expectedTexts.some(text => {
      if (exact) {
        return actualText === text;
      } else {
        return actualText?.includes(text);
      }
    });

    if (!matches) {
      throw new Error(`Text verification failed. Expected: ${expectedTexts.join(' or ')}, Got: ${actualText}`);
    }

    this.logger.debug(`Text verification passed: ${actualText}`);
  }

  /**
   * Handle browser dialogs automatically
   */
  static setupDialogHandler(page: Page, acceptDialogs: boolean = true): void {
    page.on('dialog', async dialog => {
      this.logger.info(`Dialog appeared: ${dialog.type()} - ${dialog.message()}`);
      
      if (acceptDialogs) {
        await dialog.accept();
      } else {
        await dialog.dismiss();
      }
    });
  }

  /**
   * Wait for file download
   */
  static async waitForDownload(
    page: Page,
    triggerAction: () => Promise<void>,
    timeout: number = 30000
  ): Promise<string> {
    const downloadPromise = page.waitForEvent('download', { timeout });
    
    await triggerAction();
    
    const download = await downloadPromise;
    const downloadPath = path.join(__dirname, '../downloads', download.suggestedFilename());
    
    await download.saveAs(downloadPath);
    
    this.logger.info(`File downloaded: ${downloadPath}`);
    return downloadPath;
  }

  /**
   * Monitor console messages
   */
  static setupConsoleMonitoring(page: Page): void {
    page.on('console', msg => {
      const type = msg.type();
      const text = msg.text();
      
      if (type === 'error') {
        this.logger.error(`Console error: ${text}`);
      } else if (type === 'warning') {
        this.logger.warn(`Console warning: ${text}`);
      } else {
        this.logger.debug(`Console ${type}: ${text}`);
      }
    });
  }

  /**
   * Monitor network requests
   */
  static setupNetworkMonitoring(page: Page): void {
    page.on('request', request => {
      this.logger.debug(`Request: ${request.method()} ${request.url()}`);
    });

    page.on('response', response => {
      const status = response.status();
      const url = response.url();
      
      if (status >= 400) {
        this.logger.error(`HTTP Error: ${status} ${url}`);
      } else {
        this.logger.debug(`Response: ${status} ${url}`);
      }
    });
  }

  /**
   * Generate random test data
   */
  static generateRandomData(): {
    string: (length?: number) => string;
    email: () => string;
    number: (min?: number, max?: number) => number;
    boolean: () => boolean;
    date: () => string;
  } {
    return {
      string: (length: number = 8) => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let result = '';
        for (let i = 0; i < length; i++) {
          result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
      },
      
      email: () => {
        const username = this.generateRandomData().string(10).toLowerCase();
        return `${username}@test.mileapp.com`;
      },
      
      number: (min: number = 0, max: number = 100) => {
        return Math.floor(Math.random() * (max - min + 1)) + min;
      },
      
      boolean: () => Math.random() < 0.5,
      
      date: () => new Date().toISOString().split('T')[0]
    };
  }

  /**
   * Measure performance
   */
  static async measurePerformance<T>(
    action: () => Promise<T>,
    actionName: string,
    threshold?: number
  ): Promise<{ result: T; duration: number }> {
    const startTime = Date.now();
    
    try {
      const result = await action();
      const duration = Date.now() - startTime;
      
      this.logger.logPerformance(actionName, duration, threshold);
      
      return { result, duration };
    } catch (error) {
      const duration = Date.now() - startTime;
      this.logger.error(`Performance measurement failed for "${actionName}" after ${duration}ms:`, error);
      throw error;
    }
  }

  /**
   * Retry operation with exponential backoff
   */
  static async retryWithBackoff<T>(
    operation: () => Promise<T>,
    maxRetries: number = 3,
    baseDelay: number = 1000
  ): Promise<T> {
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        if (attempt === maxRetries) {
          throw error;
        }
        
        const delay = baseDelay * Math.pow(2, attempt - 1);
        this.logger.warn(`Attempt ${attempt} failed, retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
    
    throw new Error('Max retries exceeded');
  }

  /**
   * Validate form data
   */
  static async validateFormFields(
    page: Page,
    fieldValidations: Array<{
      selector: string;
      expectedValue?: string;
      shouldBeVisible?: boolean;
      shouldBeEnabled?: boolean;
    }>
  ): Promise<void> {
    for (const validation of fieldValidations) {
      const element = page.locator(validation.selector);
      
      if (validation.shouldBeVisible !== undefined) {
        await this.verifyElementVisibility(element, validation.shouldBeVisible);
      }
      
      if (validation.shouldBeEnabled !== undefined) {
        if (validation.shouldBeEnabled) {
          await expect(element).toBeEnabled();
        } else {
          await expect(element).toBeDisabled();
        }
      }
      
      if (validation.expectedValue !== undefined) {
        const value = await element.inputValue();
        expect(value).toBe(validation.expectedValue);
      }
    }
    
    this.logger.info('Form field validation completed successfully');
  }

  /**
   * Clean up test artifacts
   */
  static async cleanup(testName: string): Promise<void> {
    try {
      // Clean up screenshots older than 7 days
      const screenshotsDir = path.resolve(__dirname, '../screenshots');
      const cutoffTime = Date.now() - (7 * 24 * 60 * 60 * 1000); // 7 days ago
      
      if (fs.existsSync(screenshotsDir)) {
        const files = fs.readdirSync(screenshotsDir);
        
        for (const file of files) {
          const filePath = path.join(screenshotsDir, file);
          const stats = fs.statSync(filePath);
          
          if (stats.mtime.getTime() < cutoffTime) {
            fs.unlinkSync(filePath);
            this.logger.debug(`Cleaned up old screenshot: ${file}`);
          }
        }
      }
      
      // Clean up downloads
      const downloadsDir = path.resolve(__dirname, '../downloads');
      if (fs.existsSync(downloadsDir)) {
        const files = fs.readdirSync(downloadsDir);
        for (const file of files) {
          fs.unlinkSync(path.join(downloadsDir, file));
        }
      }
      
      this.logger.info(`Cleanup completed for test: ${testName}`);
      
    } catch (error) {
      this.logger.warn('Cleanup warning:', error);
    }
  }
}