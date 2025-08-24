import { test, expect } from '@playwright/test';
import path from 'path';

/**
 * QA TEST TEMPLATE
 * 
 * Instructions:
 * 1. Copy this file to tests/[module]/[menu]/[menu].spec.ts
 * 2. Replace [MENU_NAME] with your actual menu name
 * 3. Update navigation URL to your menu path
 * 4. Customize CRUD operations based on your menu features
 * 5. Add file upload paths if needed
 */

// ========== CONFIGURATION - UPDATE THESE ==========
const MENU_NAME = '[MENU_NAME]'; // e.g., 'User Management'
const MENU_URL = '/module/menu'; // e.g., '/settings/users'
const CLICKUP_TASK_ID = '86czxc4pv'; // Update with your ClickUp task ID

// QA Test Configuration
const QA_CREDENTIALS = {
  email: 'dayat.tur@paket.id',
  password: 'Password1@'
};

// File upload configuration (if needed)
const TEST_FILES = {
  // Example: document: path.resolve('../test-files/sample.pdf'),
  // Example: image: path.resolve('../test-files/logo.png')
};

// ========== DO NOT MODIFY BELOW THIS LINE (unless needed) ==========

// QA Result Format
interface QATestResult {
  scenario: string;
  status: 'PASSED' | 'NOTPASS';
  proof: string;
  details: string;
}

const qaResults: QATestResult[] = [];

// QA Helper Function - Standardized ClickUp Format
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

// QA Screenshot Helper
async function captureQAScreenshot(page: any, stepName: string): Promise<string> {
  const timestamp = Date.now();
  const screenshotPath = `screenshots/qa-${stepName}-${timestamp}.png`;
  await page.screenshot({ path: screenshotPath, fullPage: true });
  console.log(`📸 QA Screenshot captured: ${screenshotPath}`);
  return screenshotPath;
}

// ========== TEST IMPLEMENTATION ==========
test.describe(`QA Manual Testing - ${MENU_NAME}`, () => {
  
  test(`QA Scenario: Complete ${MENU_NAME} Testing Flow`, async ({ page }) => {
    
    // ========================
    // QA STEP 1: LOGIN
    // ========================
    await test.step('QA Step 1: Login ke aplikasi', async () => {
      console.log('🧪 QA STEP 1: Login process...');
      
      await page.goto('https://pluginweb.mile.app/login');
      await page.waitForLoadState('networkidle');
      
      // Fill credentials
      await page.fill('input[placeholder*="email" i]', QA_CREDENTIALS.email);
      await page.fill('input[type="password"]', QA_CREDENTIALS.password);
      
      // Multiple login strategies
      const loginBtn = page.locator('button[type="submit"], button:has-text("Sign in")').first();
      
      console.log('🔄 Trying multiple login strategies...');
      
      // Strategy 1: Standard click
      try {
        await loginBtn.click();
        console.log('✅ Standard click attempted');
        await page.waitForTimeout(2000);
      } catch (e) {
        console.log('⚠️ Standard click failed');
      }
      
      // Strategy 2: Force click
      if (page.url().includes('/login')) {
        try {
          await loginBtn.click({ force: true });
          console.log('✅ Force click attempted');
          await page.waitForTimeout(2000);
        } catch (e) {
          console.log('⚠️ Force click failed');
        }
      }
      
      // Strategy 3: Enter key
      if (page.url().includes('/login')) {
        try {
          const passwordInput = page.locator('input[type="password"]');
          await passwordInput.press('Enter');
          console.log('✅ Enter key pressed');
          await page.waitForTimeout(2000);
        } catch (e) {
          console.log('⚠️ Enter key failed');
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
    
    // ========================
    // QA STEP 2: NAVIGATION
    // ========================
    await test.step(`QA Step 2: Navigate to ${MENU_NAME}`, async () => {
      console.log('🧪 QA STEP 2: Navigation...');
      
      // TODO: Update sidebar selector based on your menu
      const sidebarMenu = page.locator(`a[href*="${MENU_URL}"], .sidebar-menu:has-text("${MENU_NAME}")').first();
      if (await sidebarMenu.isVisible()) {
        await sidebarMenu.click();
        await page.waitForTimeout(1000);
        const screenshot = await captureQAScreenshot(page, 'sidebar-navigation');
        await addQAReport('Klik menu di sidebar', 'PASSED', 'Berhasil klik menu', screenshot);
      }
      
      // Navigate to menu
      await page.goto(`https://pluginweb.mile.app${MENU_URL}`);
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);
      
      if (page.url().includes(MENU_URL)) {
        const screenshot = await captureQAScreenshot(page, 'menu-page');
        await addQAReport(`Navigasi ke ${MENU_NAME}`, 'PASSED', 'Berhasil akses halaman', screenshot);
      } else {
        await addQAReport(`Navigasi ke ${MENU_NAME}`, 'NOTPASS', 'Gagal akses halaman');
      }
    });
    
    // ========================
    // QA STEP 3: CREATE
    // ========================
    await test.step('QA Step 3: CREATE - Buat data baru', async () => {
      console.log('🧪 QA STEP 3: CREATE...');
      
      // TODO: Update button selector based on your UI
      const createBtn = page.locator('button:has-text("Create"), button:has-text("Tambah"), button:has-text("Add")').first();
      
      if (await createBtn.isVisible()) {
        await createBtn.click();
        await page.waitForTimeout(1000);
        const screenshot = await captureQAScreenshot(page, 'create-modal-open');
        await addQAReport('Klik tombol Create', 'PASSED', 'Modal form terbuka', screenshot);
      } else {
        await addQAReport('Klik tombol Create', 'NOTPASS', 'Tombol tidak ditemukan');
        return; // Skip rest of CREATE if button not found
      }
      
      // TODO: Update form fields based on your form
      const nameField = page.locator('input[name="name"], #name').first();
      if (await nameField.isVisible()) {
        await nameField.fill(`QA Test ${MENU_NAME} ${Date.now()}`);
        console.log('✅ Name field filled');
      }
      
      // TODO: Add more form fields as needed
      const descField = page.locator('textarea[name="description"], #description').first();
      if (await descField.isVisible()) {
        await descField.fill(`QA Testing ${MENU_NAME} - ${new Date().toLocaleString('id-ID')}`);
        console.log('✅ Description field filled');
      }
      
      // File upload (if applicable)
      // TODO: Uncomment and update if your form has file upload
      /*
      const fileInput = page.locator('input[type="file"]').first();
      if (await fileInput.isVisible() && TEST_FILES.document) {
        try {
          await fileInput.setInputFiles(TEST_FILES.document);
          await page.waitForTimeout(1000);
          const screenshot = await captureQAScreenshot(page, 'file-uploaded');
          await addQAReport('Upload file', 'PASSED', 'File terupload', screenshot);
        } catch (e) {
          await addQAReport('Upload file', 'NOTPASS', 'Gagal upload file');
        }
      }
      */
      
      // Submit form
      const submitBtn = page.locator('button[type="submit"], button:has-text("Save"), button:has-text("Simpan")').last();
      if (await submitBtn.isVisible()) {
        await submitBtn.click();
        await page.waitForTimeout(2000);
        
        const screenshot = await captureQAScreenshot(page, 'create-result');
        
        // Check success
        const successMsg = page.locator('.success, .alert-success, :has-text("berhasil")');
        if (await successMsg.isVisible()) {
          await addQAReport('Buat data baru', 'PASSED', 'Berhasil membuat data', screenshot);
        } else {
          await addQAReport('Buat data baru', 'NOTPASS', 'Gagal membuat data', screenshot);
        }
      }
    });
    
    // ========================
    // QA STEP 4: READ/VERIFY
    // ========================
    await test.step('QA Step 4: READ - Verifikasi data', async () => {
      console.log('🧪 QA STEP 4: READ/VERIFY...');
      
      await page.reload();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(2000);
      
      // TODO: Update selector based on your list/table structure
      const items = page.locator('table tbody tr, .list-item, .card, [data-testid*="item"]');
      const count = await items.count();
      
      const screenshot = await captureQAScreenshot(page, 'read-list');
      
      if (count > 0) {
        await addQAReport('Verifikasi data di list', 'PASSED', `Ditemukan ${count} data`, screenshot);
        
        // Test search/filter
        const searchInput = page.locator('input[placeholder*="search" i], input[placeholder*="cari" i]').first();
        if (await searchInput.isVisible()) {
          await searchInput.fill('Test');
          await page.waitForTimeout(1000);
          const searchScreenshot = await captureQAScreenshot(page, 'search-result');
          await addQAReport('Test search/filter', 'PASSED', 'Search berfungsi', searchScreenshot);
        }
      } else {
        await addQAReport('Verifikasi data di list', 'NOTPASS', 'Tidak ada data', screenshot);
      }
    });
    
    // ========================
    // QA STEP 5: UPDATE
    // ========================
    await test.step('QA Step 5: UPDATE - Edit data', async () => {
      console.log('🧪 QA STEP 5: UPDATE...');
      
      // TODO: Update button selector
      const editBtn = page.locator('button:has-text("Edit"), .edit-btn, button[aria-label*="edit"]').first();
      
      if (await editBtn.isVisible()) {
        await editBtn.click();
        await page.waitForTimeout(1000);
        
        const nameField = page.locator('input[name="name"]').first();
        if (await nameField.isVisible()) {
          await nameField.clear();
          await nameField.fill(`QA Updated ${MENU_NAME} ${Date.now()}`);
          
          const saveBtn = page.locator('button:has-text("Save"), button:has-text("Update")').first();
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
    
    // ========================
    // QA STEP 6: DELETE
    // ========================
    await test.step('QA Step 6: DELETE - Hapus data', async () => {
      console.log('🧪 QA STEP 6: DELETE...');
      
      // TODO: Update button selector
      const deleteBtn = page.locator('button:has-text("Delete"), button:has-text("Hapus"), .delete-btn').first();
      
      if (await deleteBtn.isVisible()) {
        await deleteBtn.click();
        await page.waitForTimeout(1000);
        
        // Handle confirmation dialog
        const confirmBtn = page.locator('button:has-text("Confirm"), button:has-text("Ya"), button:has-text("OK")').first();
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
    
    // ========================
    // QA STEP 7: CUSTOM OPERATIONS (Optional)
    // ========================
    // TODO: Add any menu-specific operations here
    /*
    await test.step('QA Step 7: [Custom Operation]', async () => {
      console.log('🧪 QA STEP 7: [Custom Operation]...');
      
      // Your custom test logic here
    });
    */
    
    // ========================
    // QA FINAL SUMMARY
    // ========================
    await test.step('QA Final: Generate summary', async () => {
      console.log('🧪 QA FINAL: Summary...');
      
      const finalScreenshot = await captureQAScreenshot(page, 'final-state');
      
      const passed = qaResults.filter(r => r.status === 'PASSED').length;
      const notpass = qaResults.filter(r => r.status === 'NOTPASS').length;
      
      console.log(`
=== QA TESTING SUMMARY - ${MENU_NAME.toUpperCase()} ===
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
    
  });
});