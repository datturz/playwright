import { chromium, FullConfig } from '@playwright/test';
import { AuthSetup } from './utils/auth-setup';

async function globalSetup(config: FullConfig) {
  console.log('🚀 Starting global setup for Playwright tests...');

  // Skip auth setup if credentials not provided
  if (!process.env.TEST_EMAIL || !process.env.TEST_PASSWORD) {
    console.log('⚠️ No test credentials provided. Tests will run without authentication.');
    console.log('   Set TEST_EMAIL and TEST_PASSWORD in .env file for authenticated tests.');
    // Create empty auth state file so tests don't fail
    const fs = require('fs');
    fs.writeFileSync('./auth-state.json', JSON.stringify({
      cookies: [],
      origins: []
    }));
    return;
  }

  const browser = await chromium.launch();
  const page = await browser.newPage();
  const authSetup = new AuthSetup(page);

  try {
    console.log('🔐 Setting up authentication...');
    
    // Attempt login with environment credentials
    await authSetup.login({
      email: process.env.TEST_EMAIL!,
      password: process.env.TEST_PASSWORD!
    });

    // Save authentication state for reuse in tests
    await authSetup.saveAuthState(page.context(), './auth-state.json');
    
    console.log('✅ Global authentication setup completed');

  } catch (error) {
    console.error('❌ Global authentication setup failed:', error);
    console.log('⚠️ Tests will continue but may fail on protected pages');
    console.log('   Please check your TEST_EMAIL and TEST_PASSWORD in .env file');
    
    // Don't fail the entire test run if auth setup fails
    // Individual tests can still attempt authentication
    return;
  } finally {
    await browser.close();
  }
}

export default globalSetup;