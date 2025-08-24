#!/usr/bin/env node

/**
 * Test Template Generator for MileApp Playwright Tests
 * 
 * Usage:
 *   npm run generate:test
 *   npm run generate:test -- --menu "User Management" --scenario "Add New User"
 *   npm run generate:test -- --type crud --menu "Customer" 
 *   npm run generate:test -- --quick
 * 
 * This tool helps developers quickly create new test files with:
 * - Proper Page Object Model structure
 * - ClickUp integration ready
 * - Multi-language testing support
 * - Screenshot evidence collection
 */

const fs = require('fs-extra');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const question = (query) => new Promise((resolve) => rl.question(query, resolve));

// Color codes for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  red: '\x1b[31m'
};

// Test templates
const templates = {
  crud: {
    name: 'CRUD Operations',
    scenarios: [
      'View List',
      'Search Data',
      'Add New Data',
      'Edit Existing Data',
      'Delete Data',
      'Validation Testing'
    ]
  },
  workflow: {
    name: 'Workflow Testing',
    scenarios: [
      'Complete Main Flow',
      'Alternative Flow',
      'Exception Handling',
      'Validation Rules',
      'Permission Testing'
    ]
  },
  form: {
    name: 'Form Testing',
    scenarios: [
      'Field Validation',
      'Required Fields',
      'Format Validation',
      'Submit Success',
      'Submit with Errors',
      'Reset Form'
    ]
  },
  integration: {
    name: 'Integration Testing',
    scenarios: [
      'API Integration',
      'Data Sync',
      'Third Party Connection',
      'Webhook Testing',
      'Error Handling'
    ]
  },
  performance: {
    name: 'Performance Testing',
    scenarios: [
      'Page Load Time',
      'Search Performance',
      'Bulk Operations',
      'Concurrent Users',
      'Resource Usage'
    ]
  },
  localization: {
    name: 'Localization Testing',
    scenarios: [
      'Language Switching',
      'Text Translation',
      'Date Format',
      'Currency Format',
      'RTL Support'
    ]
  }
};

// Common menu items in MileApp
const commonMenus = [
  'Dashboard',
  'Task Management',
  'Route Optimization', 
  'Hub',
  'Flow',
  'Data',
  'User Management',
  'Permission',
  'Organization',
  'Team',
  'Plugin List',
  'Plugin Manager',
  'Custom Module',
  'Integration',
  'Billing',
  'Trash'
];

async function main() {
  console.log(`${colors.bright}${colors.blue}
╔══════════════════════════════════════════════════════════════╗
║     🎭 MileApp Playwright Test Generator                     ║
║     Generate test files for QA validation                    ║
╚══════════════════════════════════════════════════════════════╝
${colors.reset}`);

  // Check for quick mode
  const args = process.argv.slice(2);
  const quickMode = args.includes('--quick');
  
  let config = {};

  if (quickMode) {
    // Quick mode - generate basic test with minimal input
    config = await getQuickConfig();
  } else if (args.includes('--menu') || args.includes('--type')) {
    // Command line arguments mode
    config = getConfigFromArgs(args);
  } else {
    // Interactive mode
    config = await getInteractiveConfig();
  }

  // Generate files based on config
  await generateTestFiles(config);
  
  rl.close();
}

async function getQuickConfig() {
  console.log(`${colors.yellow}Quick mode: Generating basic test template...${colors.reset}\n`);
  
  const menuName = await question(`${colors.cyan}Enter menu/feature name: ${colors.reset}`);
  
  return {
    menuName: menuName.trim(),
    testType: 'basic',
    scenarios: ['Basic Functionality Test'],
    generatePageObject: true,
    languages: ['en', 'id'],
    clickupTaskId: process.env.CLICKUP_TASK_ID || ''
  };
}

function getConfigFromArgs(args) {
  const config = {
    menuName: '',
    testType: 'basic',
    scenarios: [],
    generatePageObject: true,
    languages: ['en', 'id']
  };

  for (let i = 0; i < args.length; i++) {
    switch(args[i]) {
      case '--menu':
        config.menuName = args[i + 1];
        break;
      case '--type':
        config.testType = args[i + 1];
        if (templates[config.testType]) {
          config.scenarios = templates[config.testType].scenarios;
        }
        break;
      case '--scenario':
        config.scenarios.push(args[i + 1]);
        break;
      case '--languages':
        config.languages = args[i + 1].split(',');
        break;
      case '--task-id':
        config.clickupTaskId = args[i + 1];
        break;
    }
  }

  return config;
}

async function getInteractiveConfig() {
  const config = {};

  // Menu selection
  console.log(`${colors.cyan}Common menus:${colors.reset}`);
  commonMenus.forEach((menu, index) => {
    console.log(`  ${index + 1}. ${menu}`);
  });
  console.log(`  0. Custom (enter your own)\n`);

  const menuChoice = await question(`${colors.cyan}Select menu number or 0 for custom: ${colors.reset}`);
  
  if (menuChoice === '0') {
    config.menuName = await question(`${colors.cyan}Enter custom menu/feature name: ${colors.reset}`);
  } else {
    config.menuName = commonMenus[parseInt(menuChoice) - 1] || 'Unknown';
  }

  // Test type selection
  console.log(`\n${colors.cyan}Test types:${colors.reset}`);
  Object.keys(templates).forEach((key, index) => {
    console.log(`  ${index + 1}. ${templates[key].name}`);
  });
  console.log(`  0. Custom scenarios\n`);

  const typeChoice = await question(`${colors.cyan}Select test type: ${colors.reset}`);
  
  if (typeChoice === '0') {
    config.testType = 'custom';
    const scenarioCount = await question(`${colors.cyan}How many test scenarios? ${colors.reset}`);
    config.scenarios = [];
    for (let i = 0; i < parseInt(scenarioCount); i++) {
      const scenario = await question(`  ${colors.cyan}Scenario ${i + 1}: ${colors.reset}`);
      config.scenarios.push(scenario);
    }
  } else {
    const typeKey = Object.keys(templates)[parseInt(typeChoice) - 1];
    config.testType = typeKey;
    config.scenarios = templates[typeKey].scenarios;
  }

  // Additional options
  const genPageObject = await question(`${colors.cyan}Generate Page Object? (y/n) [y]: ${colors.reset}`);
  config.generatePageObject = genPageObject.toLowerCase() !== 'n';

  const languages = await question(`${colors.cyan}Languages to test (comma-separated) [en,id]: ${colors.reset}`);
  config.languages = languages.trim() || 'en,id';
  config.languages = config.languages.split(',').map(l => l.trim());

  const taskId = await question(`${colors.cyan}ClickUp Task ID (optional): ${colors.reset}`);
  config.clickupTaskId = taskId.trim();

  return config;
}

async function generateTestFiles(config) {
  console.log(`\n${colors.yellow}Generating test files...${colors.reset}\n`);

  const menuNameKebab = config.menuName.toLowerCase().replace(/\s+/g, '-');
  const menuNamePascal = config.menuName.replace(/(?:^|\s)\S/g, a => a.toUpperCase()).replace(/\s+/g, '');
  const menuCode = menuNameKebab.split('-').map(w => w[0].toUpperCase()).join('');

  // Generate Page Object
  if (config.generatePageObject) {
    await generatePageObject(config, menuNameKebab, menuNamePascal);
  }

  // Generate Test File
  await generateTestFile(config, menuNameKebab, menuNamePascal, menuCode);

  // Generate Test Data
  await generateTestData(config, menuNameKebab);

  // Generate README
  await generateReadme(config, menuNameKebab);

  console.log(`\n${colors.green}✅ Test files generated successfully!${colors.reset}\n`);
  console.log(`${colors.cyan}Files created:${colors.reset}`);
  
  if (config.generatePageObject) {
    console.log(`  📄 pages/${menuNamePascal}Page.ts`);
  }
  console.log(`  🧪 tests/${menuNameKebab}/${menuNameKebab}.spec.ts`);
  console.log(`  📊 fixtures/test-data/${menuNameKebab}.json`);
  console.log(`  📖 tests/${menuNameKebab}/README.md`);

  console.log(`\n${colors.cyan}Next steps:${colors.reset}`);
  console.log(`  1. Update the Page Object selectors in pages/${menuNamePascal}Page.ts`);
  console.log(`  2. Implement test logic in tests/${menuNameKebab}/${menuNameKebab}.spec.ts`);
  console.log(`  3. Add test data in fixtures/test-data/${menuNameKebab}.json`);
  console.log(`  4. Set CLICKUP_TASK_ID in .env file`);
  console.log(`  5. Run: npm run test:${menuNameKebab}`);
  
  // Update package.json with new test script
  await updatePackageJson(menuNameKebab);
}

async function generatePageObject(config, menuNameKebab, menuNamePascal) {
  const filePath = path.join(process.cwd(), 'pages', `${menuNamePascal}Page.ts`);
  
  const content = `import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * ${config.menuName} Page Object Model
 * 
 * TODO: Update selectors based on actual implementation in mile-v3-ui
 * Check the Vue component at: mile-v3-ui/src/views/pages/...
 */
export class ${menuNamePascal}Page extends BasePage {
  // Navigation
  private readonly menuItem: Locator;
  private readonly subMenuItem: Locator;
  
  // Page Header
  private readonly pageTitle: Locator;
  private readonly searchInput: Locator;
  private readonly addButton: Locator;
  private readonly filterButton: Locator;
  
  // Data Table/List
  private readonly dataContainer: Locator;
  private readonly dataItems: Locator;
  private readonly loadingIndicator: Locator;
  private readonly emptyState: Locator;
  
  // Action Buttons
  private readonly editButton: Locator;
  private readonly deleteButton: Locator;
  private readonly viewButton: Locator;
  
  // Forms
  private readonly formModal: Locator;
  private readonly nameInput: Locator;
  private readonly descriptionInput: Locator;
  private readonly submitButton: Locator;
  private readonly cancelButton: Locator;
  
  // Confirmation Dialog
  private readonly confirmDialog: Locator;
  private readonly confirmYesButton: Locator;
  private readonly confirmNoButton: Locator;

  constructor(page: Page) {
    super(page);
    
    // TODO: Update these selectors based on actual mile-v3-ui implementation
    // Navigation
    this.menuItem = page.locator('a[href*="/${menuNameKebab}"], .sidebar-item:has-text("${config.menuName}")');
    this.subMenuItem = page.locator('.sidebar-subitem:has-text("${config.menuName}")');
    
    // Page Header  
    this.pageTitle = page.locator('h1, .page-title, .std-header__title');
    this.searchInput = page.locator('.std-search__input input, input[placeholder*="Search"]');
    this.addButton = page.locator('button:has-text("New"), button:has-text("Add"), .base-button:has-text("New")');
    this.filterButton = page.locator('button:has-text("Filter"), .filter-button');
    
    // Data Container
    this.dataContainer = page.locator('.data-container, .table-container, .list-container');
    this.dataItems = page.locator('.data-item, .table-row, tr[data-row]');
    this.loadingIndicator = page.locator('.loading-indicator, .spinner');
    this.emptyState = page.locator('.empty-state, .no-data');
    
    // Actions
    this.editButton = page.locator('button:has-text("Edit"), .edit-button').first();
    this.deleteButton = page.locator('button:has-text("Delete"), .delete-button').first();
    this.viewButton = page.locator('button:has-text("View"), .view-button').first();
    
    // Form Modal
    this.formModal = page.locator('.modal:visible, .dialog:visible');
    this.nameInput = page.locator('input[name="name"], #name-input');
    this.descriptionInput = page.locator('textarea[name="description"], #description-input');
    this.submitButton = page.locator('.modal button:has-text("Submit"), button:has-text("Save")');
    this.cancelButton = page.locator('.modal button:has-text("Cancel")');
    
    // Confirmation
    this.confirmDialog = page.locator('.swal2-container, .confirmation-dialog');
    this.confirmYesButton = page.locator('.swal2-confirm, button:has-text("Yes")');
    this.confirmNoButton = page.locator('.swal2-cancel, button:has-text("No")');
  }

  /**
   * Navigate to ${config.menuName} page
   */
  async goto(): Promise<void> {
    this.logger.info('Navigating to ${config.menuName} page');
    const baseUrl = process.env.BASE_URL || 'http://localhost:8080';
    await this.navigateTo(\`\${baseUrl}/${menuNameKebab}\`);
    await this.waitForPageLoad();
  }

  /**
   * Navigate via menu
   */
  async navigateViaMenu(): Promise<void> {
    this.logger.info('Navigating to ${config.menuName} via menu');
    await this.safeClick(this.menuItem);
    
    // Click submenu if exists
    if (await this.subMenuItem.isVisible()) {
      await this.safeClick(this.subMenuItem);
    }
    
    await this.waitForPageLoad();
    await this.takeScreenshot('${menuNameKebab}_loaded');
  }

  /**
   * Wait for page to load completely
   */
  async waitForPageLoad(): Promise<void> {
    await this.waitForLoadingToComplete();
    
    // Wait for either data or empty state
    await Promise.race([
      this.dataContainer.waitFor({ state: 'visible', timeout: 10000 }),
      this.emptyState.waitFor({ state: 'visible', timeout: 10000 })
    ]);
    
    this.logger.info('${config.menuName} page loaded');
  }

  /**
   * Search for item
   */
  async search(searchTerm: string): Promise<void> {
    this.logger.info(\`Searching for: \${searchTerm}\`);
    await this.safeType(this.searchInput, searchTerm);
    await this.page.waitForTimeout(1000); // Debounce
    await this.waitForLoadingToComplete();
    await this.takeScreenshot(\`search_\${searchTerm}\`);
  }

  /**
   * Add new item
   */
  async addNewItem(data: any): Promise<void> {
    this.logger.info(\`Adding new item: \${data.name}\`);
    
    await this.safeClick(this.addButton);
    await this.formModal.waitFor({ state: 'visible', timeout: 5000 });
    
    // Fill form
    await this.safeType(this.nameInput, data.name);
    if (data.description) {
      await this.safeType(this.descriptionInput, data.description);
    }
    
    await this.takeScreenshot('add_form_filled');
    await this.safeClick(this.submitButton);
    
    await this.formModal.waitFor({ state: 'hidden', timeout: 10000 });
    await this.waitForSuccessMessage();
    await this.takeScreenshot('add_success');
  }

  /**
   * Edit item
   */
  async editItem(itemName: string, updatedData: any): Promise<void> {
    this.logger.info(\`Editing item: \${itemName}\`);
    
    // Find and click edit button for specific item
    const itemRow = this.page.locator(\`tr:has-text("\${itemName}"), .data-item:has-text("\${itemName}")\`);
    await itemRow.locator('.edit-button, button:has-text("Edit")').click();
    
    await this.formModal.waitFor({ state: 'visible', timeout: 5000 });
    
    // Update fields
    if (updatedData.name) {
      await this.nameInput.clear();
      await this.safeType(this.nameInput, updatedData.name);
    }
    
    await this.takeScreenshot('edit_form_updated');
    await this.safeClick(this.submitButton);
    
    await this.formModal.waitFor({ state: 'hidden', timeout: 10000 });
    await this.waitForSuccessMessage();
    await this.takeScreenshot('edit_success');
  }

  /**
   * Delete item
   */
  async deleteItem(itemName: string): Promise<void> {
    this.logger.info(\`Deleting item: \${itemName}\`);
    
    // Find and click delete button
    const itemRow = this.page.locator(\`tr:has-text("\${itemName}"), .data-item:has-text("\${itemName}")\`);
    await itemRow.locator('.delete-button, button:has-text("Delete")').click();
    
    // Confirm deletion
    await this.confirmDialog.waitFor({ state: 'visible', timeout: 5000 });
    await this.takeScreenshot('delete_confirmation');
    await this.safeClick(this.confirmYesButton);
    
    await this.confirmDialog.waitFor({ state: 'hidden', timeout: 10000 });
    await this.waitForSuccessMessage();
    await this.takeScreenshot('delete_success');
  }

  /**
   * Verify page elements
   */
  async verifyPageElements(): Promise<void> {
    this.logger.info('Verifying page elements');
    
    await expect(this.searchInput).toBeVisible();
    await expect(this.addButton).toBeVisible();
    
    const hasData = await this.dataItems.count() > 0;
    const isEmpty = await this.emptyState.isVisible();
    
    expect(hasData || isEmpty).toBeTruthy();
    
    await this.takeScreenshot('page_elements_verified');
  }

  /**
   * Get total item count
   */
  async getItemCount(): Promise<number> {
    await this.waitForLoadingToComplete();
    const count = await this.dataItems.count();
    this.logger.info(\`Total items: \${count}\`);
    return count;
  }

  /**
   * Test language translation
   */
  async testTranslation(language: string): Promise<void> {
    this.logger.info(\`Testing translation for language: \${language}\`);
    
    await this.switchLanguage(language);
    
    const addButtonText = await this.addButton.textContent();
    const searchPlaceholder = await this.searchInput.getAttribute('placeholder');
    
    this.logger.info(\`Language \${language} - Add button: \${addButtonText}, Search: \${searchPlaceholder}\`);
    await this.takeScreenshot(\`translation_\${language}\`);
  }
}
`;

  await fs.ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, content);
  console.log(`  ✅ Created Page Object: ${filePath}`);
}

async function generateTestFile(config, menuNameKebab, menuNamePascal, menuCode) {
  const testDir = path.join(process.cwd(), 'tests', menuNameKebab);
  await fs.ensureDir(testDir);
  
  const filePath = path.join(testDir, `${menuNameKebab}.spec.ts`);
  
  // Generate test cases based on scenarios
  const testCases = config.scenarios.map((scenario, index) => {
    const testCode = `${menuCode}-${String(index + 1).padStart(3, '0')}`;
    return `
  test('${testCode}: ${scenario} @smoke', async ({ ${menuNameKebab}Page, clickupReporter }) => {
    // TODO: Implement test logic for: ${scenario}
    
    // Navigate to page
    await ${menuNameKebab}Page.goto();
    
    // Verify page loaded
    await ${menuNameKebab}Page.verifyPageElements();
    
    // TODO: Add specific test steps here
    
    // Take screenshot for evidence
    await ${menuNameKebab}Page.takeScreenshot('${scenario.toLowerCase().replace(/\s+/g, '_')}_result');
    
    // Report to ClickUp
    await clickupReporter.reportScenario({
      menu: '${config.menuName}',
      scenario: '${scenario}',
      status: 'Passed',
      screenshotPath: \`screenshots/${scenario.toLowerCase().replace(/\s+/g, '_')}_result.png\`,
      taskId: process.env.CLICKUP_TASK_ID || '${config.clickupTaskId}'
    });
  });`;
    return testCode;
  }).join('\n');

  const content = `import { test, expect } from '../../fixtures/base.fixtures';
import { ${menuNamePascal}Page } from '../../pages/${menuNamePascal}Page';

/**
 * ${config.menuName} Test Suite
 * 
 * Test Type: ${config.testType}
 * Created: ${new Date().toISOString().split('T')[0]}
 * 
 * ClickUp Task ID: ${config.clickupTaskId || 'Set CLICKUP_TASK_ID in .env'}
 * 
 * Test Scenarios:
${config.scenarios.map((s, i) => ` * - ${menuCode}-${String(i + 1).padStart(3, '0')}: ${s}`).join('\n')}
 */

test.describe('${config.menuName} Tests', () => {
  test.beforeEach(async ({ page, loginPage }) => {
    // Login before each test
    await loginPage.loginWithCredentials(
      process.env.TEST_USER_EMAIL!,
      process.env.TEST_USER_PASSWORD!
    );
  });

  test.afterEach(async ({ page }, testInfo) => {
    // Take screenshot on failure
    if (testInfo.status === 'failed') {
      await page.screenshot({
        path: \`screenshots/failures/\${testInfo.title}-failure.png\`,
        fullPage: true
      });
    }
  });
${testCases}

  test.describe('Translation Tests', () => {
    ${config.languages.map(lang => `
    test('${menuCode}-LANG-${lang.toUpperCase()}: Test ${lang.toUpperCase()} translation', async ({ ${menuNameKebab}Page }) => {
      await ${menuNameKebab}Page.goto();
      await ${menuNameKebab}Page.testTranslation('${lang}');
      
      // Verify translation elements
      // TODO: Add specific translation verification
    });`).join('')}
  });

  test.describe('Permission Tests @security', () => {
    test('${menuCode}-PERM-001: Verify access with valid permissions', async ({ ${menuNameKebab}Page }) => {
      await ${menuNameKebab}Page.goto();
      await ${menuNameKebab}Page.verifyPageElements();
    });

    test('${menuCode}-PERM-002: Verify restricted actions without permissions', async ({ page }) => {
      // TODO: Test with restricted user
      // Login as restricted user and verify limited access
    });
  });

  test.describe('Performance Tests @performance', () => {
    test('${menuCode}-PERF-001: Page load performance', async ({ ${menuNameKebab}Page }) => {
      const startTime = Date.now();
      await ${menuNameKebab}Page.goto();
      const loadTime = Date.now() - startTime;
      
      expect(loadTime).toBeLessThan(3000); // Should load within 3 seconds
      console.log(\`Page load time: \${loadTime}ms\`);
    });
  });
});

// Data-driven tests
test.describe('Data-Driven Tests', () => {
  const testData = require('../../fixtures/test-data/${menuNameKebab}.json');
  
  testData.items.forEach((item: any, index: number) => {
    test(\`${menuCode}-DATA-\${index + 1}: Test with data: \${item.name}\`, async ({ ${menuNameKebab}Page }) => {
      await ${menuNameKebab}Page.goto();
      
      // TODO: Implement data-driven test logic
      await ${menuNameKebab}Page.addNewItem(item);
      
      // Verify item was added
      const itemExists = await ${menuNameKebab}Page.page
        .locator(\`text=\${item.name}\`)
        .isVisible();
      expect(itemExists).toBeTruthy();
    });
  });
});
`;

  await fs.writeFile(filePath, content);
  console.log(`  ✅ Created test file: ${filePath}`);
}

async function generateTestData(config, menuNameKebab) {
  const filePath = path.join(process.cwd(), 'fixtures', 'test-data', `${menuNameKebab}.json`);
  
  const testData = {
    menu: config.menuName,
    items: [
      {
        name: `Test ${config.menuName} 1`,
        description: `Description for test ${config.menuName.toLowerCase()} item 1`,
        status: 'active',
        createdBy: 'QA Automation'
      },
      {
        name: `Test ${config.menuName} 2`,
        description: `Description for test ${config.menuName.toLowerCase()} item 2`,
        status: 'inactive',
        createdBy: 'QA Automation'
      }
    ],
    searchTerms: [
      'Test',
      config.menuName,
      'Automation'
    ],
    invalidData: {
      emptyName: {
        name: '',
        description: 'Should fail validation'
      },
      tooLong: {
        name: 'A'.repeat(256),
        description: 'Name exceeds maximum length'
      },
      specialChars: {
        name: '!@#$%^&*()',
        description: 'Special characters test'
      }
    },
    translations: {
      en: {
        add: 'Add',
        edit: 'Edit',
        delete: 'Delete',
        search: 'Search'
      },
      id: {
        add: 'Tambah',
        edit: 'Ubah',
        delete: 'Hapus',
        search: 'Cari'
      },
      ja: {
        add: '追加',
        edit: '編集',
        delete: '削除',
        search: '検索'
      }
    }
  };

  await fs.ensureDir(path.dirname(filePath));
  await fs.writeJson(filePath, testData, { spaces: 2 });
  console.log(`  ✅ Created test data: ${filePath}`);
}

async function generateReadme(config, menuNameKebab) {
  const filePath = path.join(process.cwd(), 'tests', menuNameKebab, 'README.md');
  
  const content = `# ${config.menuName} Test Suite

## Overview
Automated test suite for ${config.menuName} functionality in MileApp.

## Test Scenarios
${config.scenarios.map((s, i) => `- **${String(i + 1).padStart(3, '0')}**: ${s}`).join('\n')}

## Running Tests

### Run all ${config.menuName} tests:
\`\`\`bash
npm run test:${menuNameKebab}
\`\`\`

### Run specific test:
\`\`\`bash
npx playwright test tests/${menuNameKebab}/${menuNameKebab}.spec.ts --grep "${config.scenarios[0]}"
\`\`\`

### Run with UI mode:
\`\`\`bash
npx playwright test tests/${menuNameKebab} --ui
\`\`\`

### Run in debug mode:
\`\`\`bash
npx playwright test tests/${menuNameKebab} --debug
\`\`\`

## Configuration

### Environment Variables
Set these in your \`.env\` file:
\`\`\`env
# ClickUp Integration
CLICKUP_TASK_ID=${config.clickupTaskId || 'your-task-id-here'}

# Test User Credentials
TEST_USER_EMAIL=your-test-email@mile.app
TEST_USER_PASSWORD=your-password

# Application URL
BASE_URL=http://localhost:8080
\`\`\`

## Test Data
Test data is located in: \`fixtures/test-data/${menuNameKebab}.json\`

Modify this file to add or update test data for different scenarios.

## Page Object
Page Object Model is implemented in: \`pages/${config.menuName.replace(/\s+/g, '')}Page.ts\`

### Important Notes:
1. **Update Selectors**: The Page Object contains placeholder selectors. Update them based on actual mile-v3-ui implementation.
2. **Check Vue Components**: Review the actual Vue component at \`mile-v3-ui/src/views/pages/...\`
3. **Test Isolation**: Each test should be independent and not rely on other tests.

## ClickUp Integration
Test results are automatically reported to ClickUp task specified in CLICKUP_TASK_ID.

### Report Format:
\`\`\`
Menu: ${config.menuName}
Skenario: "[scenario name]"
Status: Passed / Not pass
Proof: Screenshot hasil testing
\`\`\`

## Languages Tested
${config.languages.map(lang => `- ${lang.toUpperCase()}`).join('\n')}

## Tags
- \`@smoke\` - Quick validation tests
- \`@regression\` - Full regression suite
- \`@critical\` - Critical path tests
- \`@security\` - Permission and security tests
- \`@performance\` - Performance validation tests

## Troubleshooting

### Common Issues:
1. **Selector not found**: Update selectors in Page Object based on actual UI
2. **Timeout errors**: Increase timeout in playwright.config.ts
3. **Login issues**: Verify test credentials in .env file
4. **ClickUp reporting fails**: Check CLICKUP_TASK_ID is set correctly

## Contributing
When adding new tests:
1. Follow the existing pattern and naming conventions
2. Update this README with new scenarios
3. Add appropriate tags for test categorization
4. Ensure tests are independent and repeatable
5. Add meaningful assertions and error messages

## Contact
For questions or issues, contact the QA team.
`;

  await fs.ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, content);
  console.log(`  ✅ Created README: ${filePath}`);
}

async function updatePackageJson(menuNameKebab) {
  const packageJsonPath = path.join(process.cwd(), 'package.json');
  const packageJson = await fs.readJson(packageJsonPath);
  
  // Add new test script
  const scriptName = `test:${menuNameKebab}`;
  if (!packageJson.scripts[scriptName]) {
    packageJson.scripts[scriptName] = `playwright test tests/${menuNameKebab}`;
    
    await fs.writeJson(packageJsonPath, packageJson, { spaces: 2 });
    console.log(`  ✅ Added script "${scriptName}" to package.json`);
  }
}

// Run the generator
main().catch(error => {
  console.error(`${colors.red}Error: ${error.message}${colors.reset}`);
  process.exit(1);
});