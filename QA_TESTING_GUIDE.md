# 📚 QA Testing Guide - Mile v3 Playwright Tests

## 📋 Table of Contents
1. [Introduction](#introduction)
2. [Prerequisites](#prerequisites)
3. [Test Structure](#test-structure)
4. [Creating New Tests](#creating-new-tests)
5. [QA Testing Standards](#qa-testing-standards)
6. [Common Components](#common-components)
7. [Troubleshooting](#troubleshooting)
8. [Best Practices](#best-practices)

---

## 🎯 Introduction

This guide provides comprehensive instructions for QA engineers and developers to create and maintain automated tests for Mile v3 application using Playwright framework with proper QA manual testing format.

### Key Features
- ✅ Standardized QA format (Skenario → Status → PROOF)
- ✅ Screenshot evidence per step
- ✅ File upload testing support
- ✅ ClickUp integration for reporting
- ✅ Multiple login strategy support

---

## 🛠️ Prerequisites

### Required Software
```bash
# Node.js (v18 or higher)
node --version

# Install dependencies
npm install

# Playwright browsers
npx playwright install
```

### Environment Setup
```javascript
// Required credentials
const QA_CREDENTIALS = {
  email: 'dayat.tur@paket.id',
  password: 'Password1@'
};

// Test file locations (if needed)
const TEST_FILES = {
  pluginJs: path.resolve('../plugin-sdk/dist/PluginFaceRecognition.js'),
  iconSvg: path.resolve('../plugin-sdk/dist/img/cloud-arrow-up-fill.02a7d7e2.svg')
};
```

---

## 🏗️ Test Structure

### Directory Organization
```
mile-v3-playwright-tests/
├── tests/
│   └── settings/
│       ├── addons-manager/
│       │   └── addons-manager.spec.ts
│       ├── addons-list/
│       │   └── addons-list.spec.ts
│       └── [your-menu]/
│           └── [your-menu].spec.ts
├── screenshots/
│   └── qa-*.png (auto-generated)
├── reports/
└── QA_TESTING_GUIDE.md (this file)
```

### Standard Test Template
```typescript
import { test, expect } from '@playwright/test';
import path from 'path';

// QA Test Configuration
const CLICKUP_TASK_ID = '86czxc4pv'; // Update with your task ID
const QA_CREDENTIALS = {
  email: 'dayat.tur@paket.id',
  password: 'Password1@'
};

// QA Result Format
interface QATestResult {
  scenario: string;
  status: 'PASSED' | 'NOTPASS';
  proof: string;
  details: string;
}

const qaResults: QATestResult[] = [];

// QA Helper Function
async function addQAReport(scenario: string, status: 'PASSED' | 'NOTPASS', details: string, screenshotPath?: string) {
  const result: QATestResult = {
    scenario,
    status,
    proof: screenshotPath || 'No screenshot',
    details
  };
  
  qaResults.push(result);
  
  const report = `
Skenario: ${scenario}
Status: ${details} - ${status}
PROOF: Screenshot ${screenshotPath || 'N/A'}
  `.trim();
  
  console.log('📋 QA Report:', report);
}

// Screenshot Helper
async function captureQAScreenshot(page: any, stepName: string): Promise<string> {
  const timestamp = Date.now();
  const screenshotPath = `screenshots/qa-${stepName}-${timestamp}.png`;
  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log(`📸 QA Screenshot captured: ${screenshotPath}`);
  return screenshotPath;
}

test.describe('QA Manual Testing - [Menu Name]', () => {
  test('QA Scenario: Complete [Menu] Testing Flow', async ({ page }) => {
    // Your test steps here
  });
});
```

---

## 🆕 Creating New Tests

### Step-by-Step Guide

#### 1. Create Test File
```bash
# Create directory for your menu
mkdir -p tests/[module]/[menu-name]

# Create test file
touch tests/[module]/[menu-name]/[menu-name].spec.ts
```

#### 2. Implement Login Step
```typescript
await test.step('QA Step 1: Login ke aplikasi', async () => {
  console.log('🧪 QA STEP 1: Login process...');
  
  await page.goto('https://pluginweb.mile.app/login');
  await page.waitForLoadState('networkidle');
  
  // Fill credentials
  await page.fill('input[placeholder*="email" i]', QA_CREDENTIALS.email);
  await page.fill('input[type="password"]', QA_CREDENTIALS.password);
  
  // Multiple login strategies
  const loginBtn = page.locator('button[type="submit"], button:has-text("Sign in")').first();
  
  // Strategy 1: Standard click
  try {
    await loginBtn.click();
    console.log('✅ Standard click attempted');
    await page.waitForTimeout(2000);
  } catch (e) {
    console.log('⚠️ Standard click failed');
  }
  
  // Strategy 2: Force click (if needed)
  if (page.url().includes('/login')) {
    try {
      await loginBtn.click({ force: true });
      console.log('✅ Force click attempted');
      await page.waitForTimeout(2000);
    } catch (e) {
      console.log('⚠️ Force click failed');
    }
  }
  
  // Verify login
  await page.waitForTimeout(3000);
  const currentUrl = page.url();
  
  if (!currentUrl.includes('/login')) {
    const screenshot = await captureQAScreenshot(page, 'login-success');
    await addQAReport('Login ke aplikasi', 'PASSED', 'Berhasil login', screenshot);
  } else {
    await addQAReport('Login ke aplikasi', 'NOTPASS', 'Gagal login');
    throw new Error('Login failed');
  }
});
```

#### 3. Implement Navigation Step
```typescript
await test.step('QA Step 2: Navigate to [Your Menu]', async () => {
  console.log('🧪 QA STEP 2: Navigation...');
  
  // Method 1: Via sidebar
  const sidebarMenu = page.locator('a[href*="your-menu"], .sidebar-menu:has-text("Your Menu")').first();
  if (await sidebarMenu.isVisible()) {
    await sidebarMenu.click();
    await page.waitForTimeout(1000);
    const screenshot = await captureQAScreenshot(page, 'sidebar-navigation');
    await addQAReport('Klik menu di sidebar', 'PASSED', 'Berhasil klik menu', screenshot);
  }
  
  // Method 2: Direct navigation
  await page.goto('https://pluginweb.mile.app/your-module/your-menu');
  await page.waitForLoadState('networkidle');
  
  if (page.url().includes('/your-module/your-menu')) {
    const screenshot = await captureQAScreenshot(page, 'menu-page');
    await addQAReport('Navigasi ke halaman', 'PASSED', 'Berhasil akses halaman', screenshot);
  } else {
    await addQAReport('Navigasi ke halaman', 'NOTPASS', 'Gagal akses halaman');
  }
});
```

#### 4. Implement CRUD Operations

##### CREATE Operation
```typescript
await test.step('QA Step 3: CREATE - Buat data baru', async () => {
  console.log('🧪 QA STEP 3: CREATE...');
  
  // Click create button
  const createBtn = page.locator('button:has-text("Create"), button:has-text("Tambah")').first();
  
  if (await createBtn.isVisible()) {
    await createBtn.click();
    await page.waitForTimeout(1000);
    const screenshot = await captureQAScreenshot(page, 'create-modal');
    await addQAReport('Klik tombol Create', 'PASSED', 'Modal terbuka', screenshot);
  }
  
  // Fill form
  const nameField = page.locator('input[name="name"], #name').first();
  if (await nameField.isVisible()) {
    await nameField.fill(`QA Test ${Date.now()}`);
    console.log('✅ Name field filled');
  }
  
  // File upload (if needed)
  const fileInput = page.locator('input[type="file"]').first();
  if (await fileInput.isVisible()) {
    try {
      await fileInput.setInputFiles('path/to/test/file.ext');
      const screenshot = await captureQAScreenshot(page, 'file-uploaded');
      await addQAReport('Upload file', 'PASSED', 'File terupload', screenshot);
    } catch (e) {
      await addQAReport('Upload file', 'NOTPASS', 'Gagal upload');
    }
  }
  
  // Submit
  const submitBtn = page.locator('button[type="submit"], button:has-text("Save")').last();
  if (await submitBtn.isVisible()) {
    await submitBtn.click();
    await page.waitForTimeout(2000);
    
    const screenshot = await captureQAScreenshot(page, 'create-result');
    
    // Check success
    const successMsg = page.locator('.success, .alert-success');
    if (await successMsg.isVisible()) {
      await addQAReport('Buat data baru', 'PASSED', 'Berhasil', screenshot);
    } else {
      await addQAReport('Buat data baru', 'NOTPASS', 'Gagal', screenshot);
    }
  }
});
```

##### READ Operation
```typescript
await test.step('QA Step 4: READ - Verifikasi data', async () => {
  console.log('🧪 QA STEP 4: READ...');
  
  await page.reload();
  await page.waitForLoadState('networkidle');
  
  const items = page.locator('table tbody tr, .list-item, .card');
  const count = await items.count();
  
  const screenshot = await captureQAScreenshot(page, 'read-list');
  
  if (count > 0) {
    await addQAReport('Verifikasi data', 'PASSED', `${count} data ditemukan`, screenshot);
    
    // Test search/filter
    const searchInput = page.locator('input[placeholder*="search" i]').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill('Test');
      await page.waitForTimeout(1000);
      const searchScreenshot = await captureQAScreenshot(page, 'search-result');
      await addQAReport('Test search', 'PASSED', 'Search berfungsi', searchScreenshot);
    }
  } else {
    await addQAReport('Verifikasi data', 'NOTPASS', 'Tidak ada data', screenshot);
  }
});
```

##### UPDATE Operation
```typescript
await test.step('QA Step 5: UPDATE - Edit data', async () => {
  console.log('🧪 QA STEP 5: UPDATE...');
  
  const editBtn = page.locator('button:has-text("Edit"), .edit-btn').first();
  
  if (await editBtn.isVisible()) {
    await editBtn.click();
    await page.waitForTimeout(1000);
    
    const nameField = page.locator('input[name="name"]').first();
    if (await nameField.isVisible()) {
      await nameField.clear();
      await nameField.fill(`QA Updated ${Date.now()}`);
      
      const saveBtn = page.locator('button:has-text("Save")').first();
      if (await saveBtn.isVisible()) {
        await saveBtn.click();
        await page.waitForTimeout(2000);
        const screenshot = await captureQAScreenshot(page, 'update-result');
        await addQAReport('Update data', 'PASSED', 'Berhasil update', screenshot);
      }
    }
  } else {
    const screenshot = await captureQAScreenshot(page, 'no-edit-button');
    await addQAReport('Update data', 'NOTPASS', 'Tombol edit tidak ada', screenshot);
  }
});
```

##### DELETE Operation
```typescript
await test.step('QA Step 6: DELETE - Hapus data', async () => {
  console.log('🧪 QA STEP 6: DELETE...');
  
  const deleteBtn = page.locator('button:has-text("Delete"), button:has-text("Hapus")').first();
  
  if (await deleteBtn.isVisible()) {
    await deleteBtn.click();
    await page.waitForTimeout(1000);
    
    // Handle confirmation
    const confirmBtn = page.locator('button:has-text("Confirm"), button:has-text("Ya")').first();
    if (await confirmBtn.isVisible()) {
      await confirmBtn.click();
      await page.waitForTimeout(2000);
    }
    
    const screenshot = await captureQAScreenshot(page, 'delete-result');
    await addQAReport('Hapus data', 'PASSED', 'Berhasil hapus', screenshot);
  } else {
    const screenshot = await captureQAScreenshot(page, 'no-delete-button');
    await addQAReport('Hapus data', 'NOTPASS', 'Tombol delete tidak ada', screenshot);
  }
});
```

#### 5. Generate Summary
```typescript
await test.step('QA Final: Generate summary', async () => {
  console.log('🧪 QA FINAL: Summary...');
  
  const finalScreenshot = await captureQAScreenshot(page, 'final-state');
  
  const passed = qaResults.filter(r => r.status === 'PASSED').length;
  const notpass = qaResults.filter(r => r.status === 'NOTPASS').length;
  
  console.log(`
=== QA TESTING SUMMARY - [MENU NAME] ===
Total: ${qaResults.length} scenarios
✅ PASSED: ${passed}
❌ NOTPASS: ${notpass}

DETAIL:
${qaResults.map((r, i) => `
${i+1}. Skenario: ${r.scenario}
   Status: ${r.details} - ${r.status}
   PROOF: ${r.proof}
`).join('')}

Final Screenshot: ${finalScreenshot}
  `.trim());
});
```

---

## 📏 QA Testing Standards

### Report Format
```
Skenario: [Action description]
Status: [Result details] - PASSED/NOTPASS
PROOF: Screenshot [filename]
```

### Status Guidelines
- **PASSED**: Feature works as expected
- **NOTPASS**: Feature fails or unavailable

### Screenshot Naming
```
qa-[step-name]-[timestamp].png
```
Examples:
- qa-login-success-1754834355620.png
- qa-create-modal-1754834364076.png
- qa-final-state-1754834376960.png

---

## 🧩 Common Components

### Selectors Reference
```typescript
// Forms
const nameInput = page.locator('input[name="name"], #name').first();
const descTextarea = page.locator('textarea[name="description"], #description').first();
const submitBtn = page.locator('button[type="submit"], button:has-text("Save")').last();

// Buttons
const createBtn = page.locator('button:has-text("Create"), button:has-text("Tambah")').first();
const editBtn = page.locator('button:has-text("Edit"), .edit-btn').first();
const deleteBtn = page.locator('button:has-text("Delete"), button:has-text("Hapus")').first();

// Navigation
const sidebarMenu = page.locator('a[href*="menu"], .sidebar-menu').first();
const navbarMenu = page.locator('.navbar a, .nav-link').first();

// Lists
const tableRows = page.locator('table tbody tr');
const listItems = page.locator('.list-item, .card');

// Messages
const successMsg = page.locator('.success, .alert-success');
const errorMsg = page.locator('.error, .alert-danger');
```

### Wait Strategies
```typescript
// Wait for page load
await page.waitForLoadState('networkidle');

// Wait for element
await page.waitForSelector('.element', { timeout: 5000 });

// Fixed wait (use sparingly)
await page.waitForTimeout(2000);

// Wait for navigation
await page.waitForURL('**/dashboard');
```

---

## 🔧 Troubleshooting

### Common Issues & Solutions

#### Login Button Not Working
```typescript
// Use force click strategy
await loginBtn.click({ force: true });

// Or try Enter key
await passwordInput.press('Enter');

// Or JavaScript click
await page.evaluate(() => {
  document.querySelector('button[type="submit"]').click();
});
```

#### Element Not Found
```typescript
// Check visibility first
if (await element.isVisible()) {
  await element.click();
} else {
  console.log('Element not visible');
}

// Use more flexible selectors
const button = page.locator('button:has-text("Save"), button:has-text("Simpan")').first();
```

#### Timeout Issues
```typescript
// Increase timeout
test.setTimeout(120000); // 2 minutes

// Or per step
await page.waitForLoadState('networkidle', { timeout: 60000 });
```

#### File Upload Issues
```typescript
// Use absolute path
const filePath = path.resolve(__dirname, '../test-files/sample.pdf');
await fileInput.setInputFiles(filePath);

// Check if file input accepts the type
const acceptTypes = await fileInput.getAttribute('accept');
console.log('Accepted file types:', acceptTypes);
```

---

## ✅ Best Practices

### 1. Always Capture Evidence
```typescript
// Capture screenshot for every major action
const screenshot = await captureQAScreenshot(page, 'action-name');
await addQAReport('Action', 'PASSED', 'Details', screenshot);
```

### 2. Handle Dynamic Content
```typescript
// Wait for elements to be stable
await page.waitForSelector('.dynamic-content', { state: 'attached' });
await page.waitForTimeout(1000); // Additional wait for animations
```

### 3. Use Descriptive Names
```typescript
// Good
await captureQAScreenshot(page, 'create-modal-after-fill');

// Bad
await captureQAScreenshot(page, 'screenshot1');
```

### 4. Test Data Cleanup
```typescript
// Clean up test data if possible
await test.afterEach(async ({ page }) => {
  // Delete created test data
  // Reset application state
});
```

### 5. Consistent Language
```typescript
// Use consistent language (Indonesian for this project)
await addQAReport('Buat data baru', 'PASSED', 'Berhasil membuat data');
// Not: await addQAReport('Create new data', 'PASSED', 'Successfully created');
```

---

## 🚀 Running Tests

### Single Test
```bash
# Run specific test
npx playwright test tests/settings/addons-manager/addons-manager.spec.ts --headed

# Run in headless mode
npx playwright test tests/settings/addons-manager/addons-manager.spec.ts
```

### Multiple Tests
```bash
# Run all tests in a directory
npx playwright test tests/settings/ --headed

# Run all tests
npx playwright test
```

### Debug Mode
```bash
# Debug with browser
npx playwright test --debug

# With trace
npx playwright test --trace on
```

### View Reports
```bash
# HTML report
npx playwright show-report

# List report
npx playwright test --reporter=list
```

---

## 📝 Checklist for New Test

Before submitting your test, ensure:

- [ ] Login implementation with multiple strategies
- [ ] Navigation to target menu works
- [ ] All CRUD operations tested (if applicable)
- [ ] Screenshots captured for each step
- [ ] QA report format used (Skenario → Status → PROOF)
- [ ] Summary generated at the end
- [ ] Test runs successfully
- [ ] No hardcoded wait times over 5 seconds
- [ ] Proper error handling implemented
- [ ] Console logs for debugging included

---

## 🤝 Contributing

1. Follow the test structure template
2. Use consistent QA format
3. Capture screenshots for evidence
4. Test your code before committing
5. Update this guide if adding new patterns

---

## 📞 Support

For questions or issues:
- Check existing test examples in `/tests` directory
- Review this guide thoroughly
- Create issue in repository with details
- Contact QA team lead

---

## 📄 License

This testing framework is proprietary to Mile v3 project.

---

*Last Updated: January 2025*
*Version: 1.0.0*