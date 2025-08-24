# Developer Guide - MileApp Playwright Testing Framework

## 🚀 Quick Start untuk Developer

Panduan ini membantu developer untuk membuat test automation setelah menyelesaikan feature atau bug fix.

## 📋 Prerequisites

1. **Install dependencies:**
```bash
npm install
npx playwright install
```

2. **Setup environment:**
```bash
cp .env.example .env
# Edit .env dengan credentials test anda
```

3. **Set ClickUp Task ID:**
```env
CLICKUP_TASK_ID=abc123  # Task ID dari ClickUp untuk reporting
```

## 🎯 Workflow Testing untuk Developer

### 1. Setelah Selesai Development

Ketika anda selesai membuat feature atau fix bug, ikuti langkah ini:

#### A. Generate Test Template Otomatis

```bash
# Interactive mode - akan dipandu step by step
npm run generate:test

# Quick mode - untuk test sederhana
npm run generate:test -- --quick

# Dengan parameter
npm run generate:test -- --menu "User Management" --type crud

# Custom scenario
npm run generate:test -- --menu "Customer" --scenario "Add New Customer" --scenario "Edit Customer"
```

#### B. Pilihan Template yang Tersedia

- **CRUD Operations**: Create, Read, Update, Delete testing
- **Workflow Testing**: Test alur kerja kompleks
- **Form Testing**: Validasi form dan input
- **Integration Testing**: Test integrasi dengan API/third party
- **Performance Testing**: Test performa dan load time
- **Localization Testing**: Test multi-bahasa

### 2. Update Page Object Selectors

Setelah generate template, update selector berdasarkan implementasi actual:

```typescript
// pages/YourFeaturePage.ts

// BEFORE (template default)
this.addButton = page.locator('button:has-text("New")');

// AFTER (sesuai implementasi anda)
this.addButton = page.locator('.btn-add-customer');
```

**Tips mencari selector yang tepat:**
1. Buka mile-v3-ui source code
2. Cari file Vue component anda
3. Copy selector yang unique (id, class, data-testid)
4. Test selector di browser DevTools

### 3. Implement Test Logic

Update test file yang di-generate:

```typescript
// tests/your-feature/your-feature.spec.ts

test('YF-001: Add New Item @smoke', async ({ yourFeaturePage, clickupReporter }) => {
  // Navigate ke page
  await yourFeaturePage.goto();
  
  // Test logic anda
  await yourFeaturePage.addNewItem({
    name: 'Test Item',
    description: 'Test Description'
  });
  
  // Verify hasil
  const itemExists = await yourFeaturePage.verifyItemExists('Test Item');
  expect(itemExists).toBeTruthy();
  
  // Screenshot untuk evidence
  await yourFeaturePage.takeScreenshot('add_item_success');
  
  // Auto report ke ClickUp
  await clickupReporter.reportScenario({
    menu: 'Your Feature',
    scenario: 'Add New Item',
    status: 'Passed',
    screenshotPath: 'screenshots/add_item_success.png'
  });
});
```

### 4. Run Test

```bash
# Run semua test untuk feature anda
npm run test:your-feature

# Run specific test
npx playwright test tests/your-feature --grep "Add New Item"

# Run dengan UI mode (recommended untuk debugging)
npm run test:ui

# Run dengan headed browser
npm run test:headed
```

## 📊 Reporting ke ClickUp

### Automatic Reporting

Setiap test akan otomatis report ke ClickUp dengan format:

```
Menu: [Nama Menu]
Skenario: "[Nama Skenario]"
Status: Passed / Not pass
Proof: Screenshot hasil testing
```

### Manual Reporting dengan MCP

Jika perlu custom reporting:

```typescript
// Dalam test file
await clickupReporter.reportScenario({
  menu: 'Plugin List',
  scenario: 'Tambah Plugin Baru',
  status: testPassed ? 'Passed' : 'Not pass',
  screenshotPath: 'path/to/screenshot.png',
  taskId: 'optional-override-task-id'
});
```

## 🌍 Multi-Language Testing

Framework support testing untuk bahasa:
- English (en)
- Bahasa Indonesia (id)
- Japanese (ja)
- Thai (th)
- Vietnamese (vi)
- Chinese (zh)

Contoh test translation:

```typescript
test('Translation Test', async ({ pluginListPage }) => {
  // Switch language
  await pluginListPage.testTranslation('id');
  
  // Verify element dalam bahasa Indonesia
  const addButton = await page.locator('button:has-text("Tambah")');
  await expect(addButton).toBeVisible();
});
```

## 🛠️ Best Practices

### 1. Naming Convention

```typescript
// Test ID format: [MENU_CODE]-[NUMBER]: [Description]
test('PLG-001: Add New Plugin @smoke', async () => {});
test('USR-002: Edit User Profile @regression', async () => {});
```

### 2. Test Tags

- `@smoke` - Test cepat untuk validasi dasar
- `@regression` - Test lengkap
- `@critical` - Test critical path
- `@security` - Test permission/security
- `@performance` - Test performa

### 3. Page Object Pattern

Selalu gunakan Page Object untuk maintainability:

```typescript
// ❌ Bad - selector langsung di test
await page.locator('.btn-add').click();

// ✅ Good - gunakan Page Object
await pluginListPage.clickAddButton();
```

### 4. Screenshot Evidence

Ambil screenshot di point penting:

```typescript
// Before action
await page.takeScreenshot('before_delete');

// After action
await page.takeScreenshot('after_delete');

// On failure (automatic)
test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status === 'failed') {
    await page.screenshot({ 
      path: `failures/${testInfo.title}.png` 
    });
  }
});
```

## 📁 Project Structure

```
mile-v3-playwright-tests/
├── pages/                  # Page Objects
│   ├── BasePage.ts        # Base class dengan common methods
│   └── YourFeaturePage.ts # Page Object untuk feature anda
├── tests/                  # Test files
│   └── your-feature/      # Folder per feature
│       ├── your-feature.spec.ts
│       └── README.md
├── fixtures/              # Test fixtures dan data
│   ├── base.fixtures.ts  # Base fixtures
│   └── test-data/        # Test data JSON
├── utils/                 # Utilities
│   ├── ClickUpMCPReporter.ts
│   └── Logger.ts
└── scripts/              # Helper scripts
    └── generate-test.js  # Test generator
```

## 🐛 Troubleshooting

### Common Issues

1. **Selector not found**
   - Check actual implementation di mile-v3-ui
   - Use browser DevTools untuk verify selector
   - Gunakan `page.pause()` untuk debug

2. **Test timeout**
   - Increase timeout: `test.setTimeout(60000)`
   - Check network/API delays
   - Add explicit waits: `await page.waitForSelector()`

3. **Login gagal**
   - Verify credentials di .env
   - Check login flow changes
   - Clear browser state: `npx playwright clean`

4. **ClickUp reporting error**
   - Verify CLICKUP_TASK_ID di .env
   - Check task exists dan accessible
   - Verify MCP ClickUp integration active

## 📚 Resources

- [Playwright Documentation](https://playwright.dev/docs/intro)
- [Page Object Model Pattern](https://playwright.dev/docs/pom)
- [MileApp UI Components](../mile-v3-ui/src/components)
- [Test Examples](./tests/)

## 💡 Tips untuk Developer

1. **Start Simple**: Mulai dengan test dasar (happy path) dulu
2. **Test Important Flows**: Focus pada critical user journey
3. **Reusable Functions**: Buat helper functions untuk action yang sering dipakai
4. **Data-Driven Tests**: Gunakan test data JSON untuk multiple scenarios
5. **Parallel Execution**: Tests berjalan parallel by default untuk speed

## 🤝 Need Help?

- Tanya QA team untuk guidance
- Check existing tests sebagai contoh
- Use `npm run codegen` untuk record actions
- Debug dengan `npm run test:debug`

---

Happy Testing! 🎭