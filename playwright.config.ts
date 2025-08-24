import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import * as path from 'path';

// Load environment-specific config
const envFile = process.env.ENV ? `.env.${process.env.ENV}` : '.env';
dotenv.config({ path: path.resolve(__dirname, envFile) });

/**
 * Playwright Configuration for MileApp UI Testing
 * Supports multiple environments and comprehensive testing scenarios
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  outputDir: './reports/test-results',
  
  /* Global setup for authentication - disabled temporarily */
  // globalSetup: './global-setup.ts',
  
  /* Run tests sequentially for stability with proper isolation */
  fullyParallel: false,
  
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  
  /* Retry on failures */
  retries: process.env.CI ? 2 : 1,
  
  /* Single worker for stability */
  workers: 1,
  
  /* Force fresh browser context for each test */
  testIdAttribute: 'data-testid',
  
  /* Reporter to use. See https://playwright.dev/docs/test-reporters */
  reporter: [
    ['html', { outputFolder: 'reports/html-report' }],
    ['json', { outputFile: 'reports/json-report/results.json' }],
    ['junit', { outputFile: 'reports/junit-report/results.xml' }],
    ['allure-playwright', { outputFolder: 'reports/allure-results' }],
    ['line']
  ],
  
  /* Shared settings for all the projects below. See https://playwright.dev/docs/api/class-testoptions. */
  use: {
    /* Base URL for tests */
    baseURL: process.env.BASE_URL || 'http://localhost:8080',
    
    /* Collect trace when retrying the failed test. See https://playwright.dev/docs/trace-viewer */
    trace: 'on-first-retry',
    
    /* Screenshot settings */
    screenshot: 'only-on-failure',
    
    /* Video settings */
    video: 'retain-on-failure',
    
    /* MacBook Air M2 screen size */
    viewport: { width: 1440, height: 900 },
    
    /* Accept downloads */
    acceptDownloads: true,
    
    /* Ignore HTTPS errors */
    ignoreHTTPSErrors: true,
    
    /* Timeout for actions */
    actionTimeout: 30000,
    
    /* Timeout for navigation */
    navigationTimeout: 60000,
    
    /* Extra HTTP headers */
    extraHTTPHeaders: {
      'Accept-Language': 'en-US,en;q=0.9',
      'User-Agent': 'MileApp-QA-Automation/1.0'
    },
    
    /* Context isolation settings */
    contextOptions: {
      ignoreHTTPSErrors: true,
      bypassCSP: true
    }
  },

  /* Chrome only for MacBook Air M2 */
  projects: [
    {
      name: 'chrome',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1440, height: 900 },
        // Use saved authentication state - disabled temporarily
        // storageState: './auth-state.json',
        launchOptions: {
          args: [
            '--start-maximized',
            '--disable-web-security',
            '--disable-features=VizDisplayCompositor',
            '--disable-dev-shm-usage',
            '--no-sandbox',
            '--disable-site-isolation-trials',
            '--disable-blink-features=AutomationControlled'
          ]
        }
      }
    }
  ],

  /* Global timeout settings */
  globalTimeout: 60000 * 60, // 1 hour
  timeout: 60000, // 1 minute per test
  expect: {
    timeout: 10000 // 10 seconds for assertions
  },

  /* Run your local dev server before starting the tests */
  webServer: process.env.START_LOCAL_SERVER ? {
    command: 'npm run serve',
    port: 8080,
    cwd: '../mile-v3-ui',
    reuseExistingServer: !process.env.CI
  } : undefined
});