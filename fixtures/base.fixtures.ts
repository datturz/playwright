import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { PluginListPage } from '../pages/PluginListPage';
import { ClickUpMCPReporter } from '../utils/ClickUpMCPReporter';

type TestFixtures = {
  loginPage: LoginPage;
  pluginListPage: PluginListPage;
  clickupReporter: ClickUpMCPReporter;
};

export const test = base.extend<TestFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  
  pluginListPage: async ({ page }, use) => {
    await use(new PluginListPage(page));
  },
  
  clickupReporter: async ({}, use) => {
    await use(new ClickUpMCPReporter());
  }
});

export { expect };