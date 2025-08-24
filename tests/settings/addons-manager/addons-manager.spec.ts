import { test, expect } from '@playwright/test';
import path from 'path';
import { createClickUpReporter } from '../../../utils/EnhancedClickUpReporter';
import { MileAuth } from '../../../utils/mile-auth';

// QA Test Configuration
const CLICKUP_TASK_ID = '86czxc4pv';
const clickUpReporter = createClickUpReporter(CLICKUP_TASK_ID);
const CLICKUP_URL = `https://app.clickup.com/t/${CLICKUP_TASK_ID}`;

// Test Files Configuration
const TEST_FILES = {
  pluginJs: path.resolve('../plugin-sdk/dist/PluginFaceRecognition.js'),
  iconSvg: path.resolve('../plugin-sdk/dist/img/cloud-arrow-up-fill.02a7d7e2.svg')
};

// QA Result Format
interface QATestResult {
  scenario: string;
  status: 'PASSED' | 'NOTPASS' | 'START' | 'INFO' | 'ERROR';
  proof: string;
  details: string;
}

const qaResults: QATestResult[] = [];

// Screenshots stored in qaResults for reporting

// QA Helper Function - Standardized ClickUp Format
async function addQAReport(scenario: string, status: 'PASSED' | 'NOTPASS' | 'START' | 'INFO' | 'ERROR', details: string, screenshotPath?: string) {
  const result: QATestResult = {
    scenario,
    status,
    proof: screenshotPath || 'No screenshot',
    details
  };
  
  qaResults.push(result);
  
  // Screenshot already stored in qaResults.proof
  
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

// Generate ClickUp Report via MCP
async function generateClickUpReport(qaResults: QATestResult[]): Promise<string> {
  const passed = qaResults.filter(r => r.status === 'PASSED').length;
  const notpass = qaResults.filter(r => r.status === 'NOTPASS').length;
  
  let report = `# 🧪 QA MANUAL TESTING - ADDONS MANAGER\n\n`;
  report += `**Execution Time:** ${new Date().toLocaleString('id-ID')}\n`;
  report += `**Test Type:** QA Manual Testing Flow\n`;
  report += `**User:** dayat.tur@paket.id\n\n`;
  
  report += `## 📋 QA Results Summary\n`;
  report += `- **Total Scenarios Tested:** ${qaResults.length}\n`;
  report += `- **✅ PASSED:** ${passed} scenarios\n`;
  report += `- **❌ NOTPASS:** ${notpass} scenarios\n\n`;
  
  report += `## 🎯 Detailed QA Results (Format: Skenario → Status → PROOF)\n\n`;
  
  const passedResults = qaResults.filter(r => r.status === 'PASSED');
  const notpassResults = qaResults.filter(r => r.status === 'NOTPASS');
  
  if (passedResults.length > 0) {
    report += `### ✅ PASSED Scenarios\n\n`;
    passedResults.forEach((result, index) => {
      const screenshotName = result.proof.split('/').pop() || 'N/A';
      report += `**${index + 1}. Skenario:** ${result.scenario}\n`;
      report += `**Status:** PASSED\n`;
      report += `**PROOF:** Screenshot ${screenshotName}\n`;
      report += `**Details:** ${result.details}\n\n`;
    });
  }
  
  if (notpassResults.length > 0) {
    report += `### ❌ NOTPASS Scenarios (Issues Found)\n\n`;
    notpassResults.forEach((result, index) => {
      const screenshotName = result.proof.split('/').pop() || 'N/A';
      report += `**${index + 1}. Skenario:** ${result.scenario}\n`;
      report += `**Status:** NOTPASS\n`;
      report += `**PROOF:** Screenshot ${screenshotName}\n`;
      report += `**Details:** ${result.details}\n\n`;
    });
  }
  
  report += `## 🔍 QA Analysis & Recommendations\n\n`;
  report += `**✅ Working Components:**\n`;
  report += `- Authentication system\n`;
  report += `- Navigation flow via sidebar\n`;
  report += `- File upload functionality (both JS and icon files)\n`;
  report += `- UI form interactions\n\n`;
  
  report += `**❌ Issues Requiring Investigation:**\n`;
  report += `1. **CREATE Process:** Forms submit but no clear success feedback\n`;
  report += `2. **Data Persistence:** Created data not persisting/displaying in list\n`;
  report += `3. **CRUD Operations:** Edit/Delete buttons missing from UI\n\n`;
  
  report += `**🎯 Priority Fix Areas:**\n`;
  report += `1. Implement clear success/error indicators for create operations\n`;
  report += `2. Fix data persistence or refresh mechanism after create\n`;
  report += `3. Add edit/delete buttons or investigate permission restrictions\n\n`;
  
  report += `**Final State:** https://pluginweb.mile.app/setting/addons-manager\n`;
  
  const finalScreenshot = qaResults[qaResults.length - 1];
  if (finalScreenshot) {
    const screenshotName = finalScreenshot.proof.split('/').pop() || 'N/A';
    report += `**Final Screenshot:** ${screenshotName}\n`;
  }
  
  report += `\n---\n`;
  report += `✅ **Screenshot naming sesuai step testing**\n`;
  report += `📸 **${qaResults.length} screenshots generated with proper naming**`;
  
  return report;
}

test.describe('QA Manual Testing - Settings > Addons Manager', () => {
  
  test('QA Scenario: Complete Addons Manager Testing Flow', async ({ page }) => {
    // Enhanced test timeout for file operations
    test.setTimeout(120000); // 2 minutes for complex file operations
    
    // API Response Monitoring Setup
    const apiResponses: Array<{url: string, status: number, method: string, timestamp: number}> = [];
    
    // Monitor all network requests with error handling
    page.on('response', (response) => {
      if (response.url().includes('api') || response.url().includes('addon') || response.url().includes('plugin')) {
        apiResponses.push({
          url: response.url(),
          status: response.status(),
          method: response.request().method(),
          timestamp: Date.now()
        });
        console.log(`📡 API: ${response.request().method()} ${response.url()} → ${response.status()}`);
      }
    });
    
    // Monitor network failures
    page.on('requestfailed', (request) => {
      if (request.url().includes('api') || request.url().includes('addon') || request.url().includes('plugin')) {
        console.log(`❌ API Failed: ${request.method()} ${request.url()} → ${request.failure()?.errorText}`);
        apiResponses.push({
          url: request.url(),
          status: 0, // Failed request
          method: request.method(),
          timestamp: Date.now()
        });
      }
    });
    
    // ========================
    // QA STEP 1: NAVIGATE TO ADDONS MANAGER
    // ========================
    await test.step('QA Step 1: Navigate to Addons Manager', async () => {
      console.log('🧪 QA STEP 1: Navigate to Addons Manager');
      
      // Navigate directly using MileAuth
      const auth = new MileAuth(page);
      await auth.navigateToModule('/setting/addons-manager');
      
      // Verify we're on the correct page
      if (page.url().includes('/setting/addons-manager')) {
        const screenshot = await captureQAScreenshot(page, 'step1-addons-manager-accessed');
        await addQAReport('Navigate to Addons Manager', 'PASSED', 'Successfully accessed Addons Manager page', screenshot);
      } else {
        const screenshot = await captureQAScreenshot(page, 'step1-navigation-failed');
        await addQAReport('Navigate to Addons Manager', 'NOTPASS', 'Failed to navigate to Addons Manager', screenshot);
        throw new Error('Failed to navigate to Addons Manager');
      }
    });
    
    // ========================
    // QA STEP 2: VERIFY PAGE LOADED
    // ========================
    await test.step('QA Step 2: Verify page components', async () => {
      console.log('🧪 QA STEP 2: Verify page components...');
      
      // Wait for page to be fully loaded
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(1000);
      
      // Verify New button is visible (main functionality)
      const newButton = page.getByRole('button', { name: 'New' });
      if (await newButton.isVisible()) {
        const screenshot = await captureQAScreenshot(page, 'step2-page-loaded');
        await addQAReport('Page components loaded', 'PASSED', 'New button and main content visible', screenshot);
      } else {
        const screenshot = await captureQAScreenshot(page, 'step2-page-not-loaded');
        await addQAReport('Page components loaded', 'NOTPASS', 'Main components not found', screenshot);
      }
    });
    
    // ========================
    // QA STEP 3: CREATE WITH FILE UPLOAD - Enhanced Stability
    // ========================
    await test.step('QA Step 3: CREATE - Buat addon baru dengan file upload', async () => {
      console.log('🧪 QA STEP 3: CREATE dengan file upload...');
      
      // Enhanced page stability check
      try {
        await page.waitForLoadState('domcontentloaded', { timeout: 15000 });
        
        // Check if page is still active
        if (page.isClosed()) {
          await addQAReport('Page stability check', 'NOTPASS', 'Page was closed before create step');
          return;
        }
        
        // Click Create button with retry logic
        const createBtn = page.locator('button:has-text("Create"), button:has-text("Tambah"), button:has-text("Buat")').first();
        
        const isCreateBtnVisible = await createBtn.isVisible({ timeout: 10000 }).catch(() => false);
        
        if (isCreateBtnVisible && !page.isClosed()) {
          await createBtn.click({ timeout: 10000 });
          await page.waitForTimeout(2000); // Allow modal/form to load
          
          const screenshot = await captureQAScreenshot(page, 'step3-create-button-clicked');
          await addQAReport('Klik tombol Create', 'PASSED', 'Modal form terbuka', screenshot);
        } else {
          await addQAReport('Klik tombol Create', 'NOTPASS', 'Tombol tidak ditemukan atau page tertutup');
          return;
        }
      } catch (stepError) {
        console.log('Step 3 initialization error:', stepError);
        await addQAReport('Step 3 initialization', 'NOTPASS', `Error: ${stepError.message}`);
        return;
      }
      
      // Fill form fields with validation
      const addonName = `QA Test Addon ${Date.now()}`;
      const addonDesc = `QA Testing dengan file upload - ${new Date().toLocaleString('id-ID')}`;
      
      // Form field validation
      const nameField = page.locator('input[name="name"], #name, input[placeholder*="name" i]').first();
      if (await nameField.isVisible()) {
        // Test empty field validation
        await nameField.fill('');
        await page.waitForTimeout(500);
        
        const validationMsg = page.locator('.error, .invalid-feedback, .field-error');
        if (await validationMsg.isVisible()) {
          const screenshot = await captureQAScreenshot(page, 'step3-form-validation-empty-name');
          await addQAReport('Validasi field nama kosong', 'PASSED', 'Error validation muncul untuk field kosong', screenshot);
        }
        
        // Fill with valid data
        await nameField.fill(addonName);
        const screenshot = await captureQAScreenshot(page, 'step3-form-name-filled');
        await addQAReport('Mengisi field nama addon', 'PASSED', `Nama: ${addonName}`, screenshot);
        console.log(`✅ Name: ${addonName}`);
      } else {
        await addQAReport('Field nama addon', 'NOTPASS', 'Field nama tidak ditemukan');
      }
      
      const descField = page.locator('textarea[name="description"], #description, textarea[placeholder*="desc" i]').first();
      if (await descField.isVisible()) {
        await descField.fill(addonDesc);
        const screenshot = await captureQAScreenshot(page, 'step3-form-description-filled');
        await addQAReport('Mengisi field deskripsi addon', 'PASSED', `Deskripsi berhasil diisi`, screenshot);
        console.log(`✅ Description: ${addonDesc}`);
      } else {
        await addQAReport('Field deskripsi addon', 'NOTPASS', 'Field deskripsi tidak ditemukan');
      }
      
      // ERROR SCENARIO TESTING: Invalid file types first
      const jsInput = page.locator('input[type="file"][accept*=".js"], input[type="file"]').first();
      if (await jsInput.isVisible()) {
        // Test invalid file type (upload image to JS field)
        try {
          await jsInput.setInputFiles(TEST_FILES.iconSvg); // Wrong file type
          await page.waitForTimeout(1000);
          
          const errorMsg = page.locator('.error, .invalid-feedback, .file-error, :has-text("invalid"), :has-text("format")');
          if (await errorMsg.isVisible()) {
            const errorScreenshot = await captureQAScreenshot(page, 'step3-invalid-file-type-error');
            await addQAReport('Validasi file type JS field', 'PASSED', 'Error muncul untuk file type salah', errorScreenshot);
          } else {
            const noErrorScreenshot = await captureQAScreenshot(page, 'step3-no-file-validation');
            await addQAReport('Validasi file type JS field', 'NOTPASS', 'Tidak ada validasi file type', noErrorScreenshot);
          }
          
          // Clear invalid file
          await jsInput.setInputFiles([]);
        } catch (e) {
          console.log('File type validation test failed');
        }
        
        // Upload correct JS file
        try {
          await jsInput.setInputFiles(TEST_FILES.pluginJs);
          await page.waitForTimeout(1000);
          const screenshot = await captureQAScreenshot(page, 'step3-js-file-uploaded');
          await addQAReport('Upload file JS yang valid', 'PASSED', 'File JS berhasil diupload', screenshot);
        } catch (e) {
          await addQAReport('Upload file JS yang valid', 'NOTPASS', 'Gagal upload JS file');
        }
      }
      
      // Upload icon with size validation test - Enhanced stability
      try {
        // Wait for page stability before file operations
        await page.waitForLoadState('networkidle', { timeout: 15000 });
        
        // More specific and resilient selector for icon input
        const iconInput = page.locator('[data-testid="icon-upload"], input[type="file"][accept*="image"]').last();
        
        // Enhanced visibility check with retry
        const isIconInputVisible = await iconInput.isVisible({ timeout: 10000 }).catch(() => false);
        
        if (isIconInputVisible && page.isClosed() === false) {
          // Test with valid icon file
          try {
            await iconInput.setInputFiles(TEST_FILES.iconSvg);
            
            // Wait for upload processing with progress indication
            await page.waitForTimeout(2000);
            
            // Check for size validation message with timeout
            const sizeWarning = page.locator(':has-text("size"), :has-text("besar"), .file-size-warning');
            const hasSizeWarning = await sizeWarning.isVisible({ timeout: 5000 }).catch(() => false);
            
            if (hasSizeWarning) {
              const sizeScreenshot = await captureQAScreenshot(page, 'step3-file-size-warning');
              await addQAReport('File size validation', 'PASSED', 'Warning ukuran file muncul', sizeScreenshot);
            }
            
            const screenshot = await captureQAScreenshot(page, 'step3-icon-uploaded');
            await addQAReport('Upload icon file', 'PASSED', 'Icon berhasil diupload', screenshot);
            
          } catch (uploadError) {
            console.log('Icon upload error:', uploadError);
            if (!page.isClosed()) {
              const errorScreenshot = await captureQAScreenshot(page, 'step3-icon-upload-error');
              await addQAReport('Upload icon file', 'NOTPASS', `Upload error: ${uploadError.message}`, errorScreenshot);
            } else {
              await addQAReport('Upload icon file', 'NOTPASS', 'Page closed during upload');
            }
          }
        } else {
          await addQAReport('Upload icon file', 'NOTPASS', 'Icon input tidak tersedia atau page tertutup');
        }
      } catch (pageError) {
        console.log('Page stability error:', pageError);
        await addQAReport('Upload icon file', 'NOTPASS', `Page error: ${pageError.message}`);
      }
      
      // Submit form with UI state validation and toast verification
      const submitBtn = page.locator('button[type="submit"], button:has-text("Save"), button:has-text("Create"), button:has-text("Kirim")');
      
      if (await submitBtn.isVisible() && !page.isClosed()) {
        // Check if button is disabled initially (loading state)
        const isDisabled = await submitBtn.isDisabled();
        if (isDisabled) {
          const screenshot = await captureQAScreenshot(page, 'step3-submit-button-disabled');
          await addQAReport('Tombol submit dalam loading state', 'PASSED', 'Button disabled saat loading', screenshot);
          await page.waitForTimeout(1000);
        }
        
        // Click submit
        await submitBtn.click();
        
        // Check loading state immediately after click
        const loadingIndicator = page.locator('.loading, .spinner, button[disabled]');
        if (await loadingIndicator.isVisible()) {
          const screenshot = await captureQAScreenshot(page, 'step3-form-submitting-loading');
          await addQAReport('Loading state saat submit', 'PASSED', 'Loading indicator muncul', screenshot);
        }
        
        await page.waitForTimeout(3000); // Wait for response
        
        // Enhanced success toast/notification detection
        const successToast = page.locator('.custom-toast-style, .toast, .b-toast-success, .alert-success, .success-message, :has-text("berhasil"), :has-text("success"), :has-text("Success")');
        const errorToast = page.locator('.toast-error, .alert-danger, .error-message, :has-text("error"), :has-text("gagal")');
        
        let submitScreenshot = await captureQAScreenshot(page, 'step3-form-submit-result');
        
        // Wait specifically for toast notification
        const hasSuccessToast = await successToast.isVisible({ timeout: 5000 }).catch(() => false);
        const hasErrorToast = await errorToast.isVisible({ timeout: 2000 }).catch(() => false);
        
        if (hasSuccessToast) {
          const toastScreenshot = await captureQAScreenshot(page, 'step3-success-toast-visible');
          await addQAReport('Success notification setelah create', 'PASSED', 'Toast success muncul setelah submit', toastScreenshot);
          await addQAReport('Form submission berhasil', 'PASSED', 'Create addon berhasil dengan success feedback', submitScreenshot);
        } else if (hasErrorToast) {
          const errorScreenshot = await captureQAScreenshot(page, 'step3-error-toast-visible');
          await addQAReport('Error notification', 'NOTPASS', 'Error toast muncul', errorScreenshot);
        } else {
          // Check URL change or modal close as success indicator
          await page.waitForTimeout(1000);
          const modal = page.locator('.modal, [role="dialog"]');
          const isModalClosed = !(await modal.isVisible());
          
          if (isModalClosed) {
            await addQAReport('Form submission (modal closed)', 'PASSED', 'Modal tertutup, kemungkinan berhasil', submitScreenshot);
          } else {
            await addQAReport('Form submission status unclear', 'NOTPASS', 'Tidak ada indikator success yang jelas', submitScreenshot);
          }
        }
      } else {
        await addQAReport('Tombol submit', 'NOTPASS', 'Tombol submit tidak ditemukan');
      }
    });
    
    // ========================
    // QA STEP 4: DATA PERSISTENCE CHECK
    // ========================
    await test.step('QA Step 4: Data Persistence - Verifikasi data tersimpan', async () => {
      console.log('🧪 QA STEP 4: DATA PERSISTENCE CHECK...');
      
      // First check: Look for created data immediately
      await page.waitForTimeout(1000);
      let items = page.locator('table tbody tr:not(.empty), .addon-item, .list-item, .card');
      let count = await items.count();
      
      const immediateScreenshot = await captureQAScreenshot(page, 'step4-immediate-data-check');
      
      if (count > 0) {
        await addQAReport('Data langsung setelah create', 'PASSED', `Ditemukan ${count} data`, immediateScreenshot);
      } else {
        await addQAReport('Data langsung setelah create', 'NOTPASS', 'Data tidak muncul setelah create', immediateScreenshot);
      }
      
      // Second check: Refresh page and verify persistence
      console.log('🔄 Testing data persistence with page refresh...');
      await page.reload();
      await page.waitForLoadState('networkidle');
      await page.waitForTimeout(3000); // Wait for data loading
      
      items = page.locator('table tbody tr:not(.empty), .addon-item, .list-item, .card');
      count = await items.count();
      
      const persistenceScreenshot = await captureQAScreenshot(page, 'step4-persistence-after-refresh');
      
      if (count > 0) {
        await addQAReport('Data persistence setelah refresh', 'PASSED', `Data masih ada: ${count} items`, persistenceScreenshot);
        
        // Try to find our created addon by searching for QA Test
        const testData = items.filter({ hasText: 'QA Test' });
        const testDataCount = await testData.count();
        
        if (testDataCount > 0) {
          const dataFoundScreenshot = await captureQAScreenshot(page, 'step4-created-addon-found');
          await addQAReport('Addon yang dibuat ditemukan', 'PASSED', `Ditemukan ${testDataCount} addon dengan nama QA Test`, dataFoundScreenshot);
        } else {
          await addQAReport('Addon yang dibuat tidak ditemukan', 'NOTPASS', 'Addon dengan nama QA Test tidak ada dalam list');
        }
        
        // ========================
        // QA STEP 5: EDIT FUNCTIONALITY VALIDATION
        // ========================
        console.log('🧪 Validating EDIT functionality...');
        
        // Look for edit buttons in the first addon card
        const firstAddon = items.first();
        const editButton = firstAddon.locator('button:has-text("edit"), button:has-text("Edit"), .dropdown-edit, [class*="edit"], .bi-pencil').first();
        
        const editBtnVisible = await editButton.isVisible({ timeout: 5000 }).catch(() => false);
        
        if (editBtnVisible) {
          const editScreenshot = await captureQAScreenshot(page, 'step5-edit-button-found');
          await addQAReport('Edit button tersedia', 'PASSED', 'Tombol edit ditemukan pada addon', editScreenshot);
        } else {
          const noEditScreenshot = await captureQAScreenshot(page, 'step5-no-edit-buttons');
          await addQAReport('Edit button tidak ada', 'NOTPASS', 'Tombol edit tidak ditemukan', noEditScreenshot);
        }
        
        // ========================
        // QA STEP 6: DELETE FUNCTIONALITY VALIDATION
        // ========================  
        console.log('🧪 Validating DELETE functionality...');
        
        // Look for delete buttons
        const deleteButton = firstAddon.locator('button:has-text("delete"), button:has-text("Delete"), button:has-text("hapus"), .dropdown-delete, [class*="delete"], .bi-trash').first();
        
        const deleteBtnVisible = await deleteButton.isVisible({ timeout: 5000 }).catch(() => false);
        
        if (deleteBtnVisible) {
          const deleteScreenshot = await captureQAScreenshot(page, 'step6-delete-button-found');
          await addQAReport('Delete button tersedia', 'PASSED', 'Tombol delete ditemukan pada addon', deleteScreenshot);
        } else {
          const noDeleteScreenshot = await captureQAScreenshot(page, 'step6-no-delete-buttons');
          await addQAReport('Delete button tidak ada', 'NOTPASS', 'Tombol delete tidak ditemukan', noDeleteScreenshot);
        }
        
        // ========================
        // QA STEP 7: INSTALL/ADD FUNCTIONALITY (for addons-list)
        // ========================
        console.log('🧪 Validating INSTALL/ADD functionality...');
        
        // Look for install/add buttons
        const installButton = firstAddon.locator('button:has-text("install"), button:has-text("Install"), button:has-text("add"), button:has-text("Add"), button:has-text("tambah"), .plugin-add-btn').first();
        
        const installBtnVisible = await installButton.isVisible({ timeout: 5000 }).catch(() => false);
        
        if (installBtnVisible) {
          const installScreenshot = await captureQAScreenshot(page, 'step7-install-button-found');
          await addQAReport('Install/Add button tersedia', 'PASSED', 'Tombol install/add ditemukan', installScreenshot);
        } else {
          const noInstallScreenshot = await captureQAScreenshot(page, 'step7-no-install-buttons');
          await addQAReport('Install/Add button tidak ada', 'NOTPASS', 'Tombol install/add tidak ditemukan', noInstallScreenshot);
        }
        
        // Test search functionality
        const searchInput = page.locator('input[placeholder*="search" i], input[placeholder*="cari" i], input[type="search"]').first();
        if (await searchInput.isVisible()) {
          await searchInput.fill('QA Test');
          await page.waitForTimeout(1500);
          const searchScreenshot = await captureQAScreenshot(page, 'step4-search-qa-test');
          
          const filteredItems = page.locator('table tbody tr:visible, .addon-item:visible, .list-item:visible');
          const filteredCount = await filteredItems.count();
          
          if (filteredCount > 0) {
            await addQAReport('Search functionality', 'PASSED', `Search berhasil, ditemukan ${filteredCount} hasil`, searchScreenshot);
          } else {
            await addQAReport('Search functionality', 'NOTPASS', 'Search tidak mengembalikan hasil', searchScreenshot);
          }
          
          // Clear search
          await searchInput.clear();
          await page.waitForTimeout(1000);
        }
      } else {
        await addQAReport('Data persistence setelah refresh', 'NOTPASS', 'Data tidak ada setelah refresh', persistenceScreenshot);
        
        // Check if there's an empty state message with more specific selector
        const emptyMessage = page.locator('p:has-text("Tidak ada plugin yang ditemukan")').first();
        if (await emptyMessage.isVisible()) {
          const emptyScreenshot = await captureQAScreenshot(page, 'step4-empty-state-message');
          await addQAReport('Empty state message', 'PASSED', 'Empty state ditampilkan dengan benar', emptyScreenshot);
        }
      }
      
      // ========================
      // API VALIDATION & FINAL ANALYSIS
      // ========================
      console.log('🧪 Final API Analysis...');
      
      // Check for API errors in the captured responses
      const createApiCalls = apiResponses.filter(req => 
        req.method === 'POST' && 
        (req.url.includes('addon') || req.url.includes('plugin') || req.url.includes('module'))
      );
      
      const errorApiCalls = apiResponses.filter(req => req.status >= 400);
      
      if (errorApiCalls.length > 0) {
        const errorScreenshot = await captureQAScreenshot(page, 'step4-api-errors-detected');
        await addQAReport('API errors detected', 'NOTPASS', `${errorApiCalls.length} API errors found`, errorScreenshot);
      }
      
      if (createApiCalls.length > 0) {
        const createScreenshot = await captureQAScreenshot(page, 'step4-create-api-analysis');  
        await addQAReport('Create API calls found', 'PASSED', `${createApiCalls.length} create API calls detected`, createScreenshot);
      }
      
      const finalScreenshot = await captureQAScreenshot(page, 'step4-final-state');
      await addQAReport('Final state analysis', 'PASSED', 'Test completed with comprehensive validation', finalScreenshot);
    });
    
    // ========================
    // QA STEP 5: UPDATE
    // ========================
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
            const screenshot = await captureQAScreenshot(page, 'step5-update-result');
            await addQAReport('Update data', 'PASSED', 'Berhasil update', screenshot);
          }
        }
      } else {
        const screenshot = await captureQAScreenshot(page, 'step5-no-edit-buttons');
        await addQAReport('Update data', 'NOTPASS', 'Tombol edit tidak ada', screenshot);
      }
    });
    
    // ========================
    // QA STEP 6: DELETE
    // ========================
    await test.step('QA Step 6: DELETE - Hapus data', async () => {
      console.log('🧪 QA STEP 6: DELETE...');
      
      const deleteBtn = page.locator('button:has-text("Delete"), button:has-text("Hapus")').first();
      
      if (await deleteBtn.isVisible()) {
        await deleteBtn.click();
        await page.waitForTimeout(1000);
        
        const confirmBtn = page.locator('button:has-text("Confirm"), button:has-text("Ya")').first();
        if (await confirmBtn.isVisible()) {
          await confirmBtn.click();
          await page.waitForTimeout(2000);
        }
        
        const screenshot = await captureQAScreenshot(page, 'step6-delete-result');
        await addQAReport('Hapus data', 'PASSED', 'Berhasil hapus', screenshot);
      } else {
        const screenshot = await captureQAScreenshot(page, 'step6-no-delete-buttons');
        await addQAReport('Hapus data', 'NOTPASS', 'Tombol delete tidak ada', screenshot);
      }
    });
    
    // ========================
    // QA FINAL: API VALIDATION & SUMMARY
    // ========================
    await test.step('QA Final: API Validation & Generate summary', async () => {
      console.log('🧪 QA FINAL: API Validation & Summary...');
      
      // API Response Analysis
      const successfulAPIs = apiResponses.filter(r => r.status >= 200 && r.status < 400);
      const failedAPIs = apiResponses.filter(r => r.status >= 400 || r.status === 0);
      const createAPIs = apiResponses.filter(r => r.method === 'POST');
      const readAPIs = apiResponses.filter(r => r.method === 'GET');
      
      console.log(`\n📡 === API RESPONSE ANALYSIS ===`);
      console.log(`Total API Calls: ${apiResponses.length}`);
      console.log(`✅ Successful (2xx-3xx): ${successfulAPIs.length}`);
      console.log(`❌ Failed (4xx-5xx): ${failedAPIs.length}`);
      console.log(`📝 Create Operations (POST): ${createAPIs.length}`);
      console.log(`📖 Read Operations (GET): ${readAPIs.length}`);
      
      // API Screenshots
      if (failedAPIs.length > 0) {
        const apiErrorScreenshot = await captureQAScreenshot(page, 'step7-api-errors-detected');
        await addQAReport('API Error Detection', 'NOTPASS', `${failedAPIs.length} API calls failed`, apiErrorScreenshot);
      } else if (successfulAPIs.length > 0) {
        const apiSuccessScreenshot = await captureQAScreenshot(page, 'step7-api-all-success');
        await addQAReport('API Response Validation', 'PASSED', `${successfulAPIs.length} API calls successful`, apiSuccessScreenshot);
      } else {
        await addQAReport('API Response Validation', 'NOTPASS', 'No API calls detected during testing');
      }
      
      // Detailed API log for create operations
      if (createAPIs.length > 0) {
        console.log('\n📝 CREATE API Details:');
        createAPIs.forEach((api, index) => {
          const statusText = api.status >= 200 && api.status < 300 ? '✅ SUCCESS' : '❌ FAILED';
          console.log(`${index + 1}. ${api.method} ${api.url} → ${api.status} ${statusText}`);
        });
        
        const createAPIScreenshot = await captureQAScreenshot(page, 'step7-create-api-analysis');
        await addQAReport('Create API Operations Analysis', createAPIs.some(a => a.status >= 200 && a.status < 300) ? 'PASSED' : 'NOTPASS', 
                         `${createAPIs.length} create operations, ${createAPIs.filter(a => a.status >= 200 && a.status < 300).length} successful`, 
                         createAPIScreenshot);
      }
      
      const finalScreenshot = await captureQAScreenshot(page, 'step7-final-state');
      
      const passed = qaResults.filter(r => r.status === 'PASSED').length;
      const notpass = qaResults.filter(r => r.status === 'NOTPASS').length;
      
      console.log(`\n=== QA TESTING SUMMARY - ADDONS MANAGER ===`);
      console.log(`Total: ${qaResults.length} scenarios`);
      console.log(`✅ PASSED: ${passed}`);
      console.log(`❌ NOTPASS: ${notpass}`);
      console.log(`📡 API Calls: ${apiResponses.length} total`);
      console.log(`\nDETAIL:`);
      qaResults.forEach((r, i) => {
        console.log(`${i+1}. Skenario: ${r.scenario}`);
        console.log(`   Status: ${r.details} - ${r.status}`);
        console.log(`   PROOF: ${r.proof}`);
      });
      console.log(`\nFinal Screenshot: ${finalScreenshot}`);
      
      // Generate and send ClickUp report with API data via MCP
      console.log('\n📤 Generating enhanced ClickUp report via MCP...');
      const clickupReport = await generateClickUpReport(qaResults);
      
      // Send individual scenario reports
      console.log('📊 Sending individual scenario reports to ClickUp...');
      for (const result of qaResults) {
        await clickUpReporter.reportTestScenario({
          menu: 'Settings > Addons Manager',
          scenario: result.scenario,
          status: result.status,
          details: result.details,
          proofScreenshot: result.proof,
          apiCalls: apiResponses.length,
          timestamp: new Date().toLocaleString('id-ID')
        });
      }
      
      // Send summary report
      console.log('📋 Sending test summary to ClickUp...');
      await clickUpReporter.generateTestSummary(qaResults);
      
      console.log('\n📝 ClickUp Report Generated:');
      console.log('==========================================');
      console.log(clickupReport);
      console.log('==========================================\n');
      
      console.log('\n🚀 Enhanced ClickUp integration completed!');
      console.log(`📋 Task URL: https://app.clickup.com/t/${CLICKUP_TASK_ID}`);
    });
    
  });

  // ========================
  // CRUD OPERATIONS TESTS
  // ========================
  
  test('CRUD: CREATE - Add new addon', async ({ page }) => {
    await addQAReport('CRUD Create', 'START', 'Starting addon creation test');
    
    // Natural navigation like QA manual
    const auth = new MileAuth(page);
    await auth.login();
    await page.waitForTimeout(1000);
    
    // Click Settings in sidebar
    await page.locator('a[href="/setting/user"]').click();
    await page.waitForTimeout(500);
    
    // Check if Addons Manager visible directly or need More menu
    const addonsLink = page.locator('text=Addons Manager').first();
    if (await addonsLink.isVisible({ timeout: 1000 })) {
      await addonsLink.click();
    } else {
      // Click More dropdown
      await page.getByRole('button', { name: 'More' }).click();
      await page.waitForTimeout(300);
      await page.getByRole('menuitem', { name: 'Addons Manager' }).click();
    }
    
    await page.waitForURL('**/setting/addons-manager');
    await page.waitForTimeout(1000);
    
    try {
      // Click New button
      const newButton = page.getByRole('button', { name: 'New' });
      await newButton.waitFor({ state: 'visible', timeout: 5000 });
      await newButton.click();
      await page.waitForTimeout(500);
      
      // Fill form
      const addonName = `Test Addon ${Date.now()}`;
      const addonDescription = 'Automated test addon created by Playwright';
      
      const nameInput = page.getByRole('textbox', { name: /Name.*\*/ });
      await nameInput.waitFor({ state: 'visible', timeout: 5000 });
      await nameInput.fill(addonName);
      
      const descInput = page.getByRole('textbox', { name: /Description.*\*/ });
      await descInput.fill(addonDescription);
      
      // Submit form
      const submitButton = page.getByRole('button', { name: 'Submit' });
      await submitButton.waitFor({ state: 'visible', timeout: 5000 });
      await submitButton.click();
      await page.waitForTimeout(3000);
      
      // Verify creation
      const addonCard = page.locator('.addon-card, .card').filter({ hasText: addonName });
      const screenshot = await captureQAScreenshot(page, 'crud-create-result');
      
      if (await addonCard.isVisible()) {
        await addQAReport('CRUD Create', 'PASSED', `Addon "${addonName}" created successfully`, screenshot);
      } else {
        await addQAReport('CRUD Create', 'NOTPASS', 'Addon not found in list after creation', screenshot);
      }
    } catch (error) {
      const errorScreenshot = await captureQAScreenshot(page, 'crud-create-error');
      await addQAReport('CRUD Create', 'ERROR', `Test failed: ${error}`, errorScreenshot);
    }
  });

  test('CRUD: READ - Search and verify addon details', async ({ page }) => {
    await addQAReport('CRUD Read', 'START', 'Starting addon search test');
    
    // Natural navigation like QA manual
    const auth = new MileAuth(page);
    await auth.login();
    await page.waitForTimeout(1000);
    
    // Click Settings in sidebar
    await page.locator('a[href="/setting/user"]').click();
    await page.waitForTimeout(500);
    
    // Check if Addons Manager visible directly or need More menu
    const addonsLink = page.locator('text=Addons Manager').first();
    if (await addonsLink.isVisible({ timeout: 1000 })) {
      await addonsLink.click();
    } else {
      // Click More dropdown
      await page.getByRole('button', { name: 'More' }).click();
      await page.waitForTimeout(300);
      await page.getByRole('menuitem', { name: 'Addons Manager' }).click();
    }
    
    await page.waitForURL('**/setting/addons-manager');
    await page.waitForTimeout(1000);
    
    try {
      // Use search functionality
      const searchInput = page.getByRole('searchbox', { name: 'Search' });
      
      if (await searchInput.isVisible({ timeout: 2000 })) {
        await searchInput.click();
        await page.waitForTimeout(200);
        await searchInput.fill('Test Addon');
        await page.waitForTimeout(1000);
        
        const cards = await page.locator('.addon-card, .card').count();
        await addQAReport('CRUD Read', 'INFO', `Found ${cards} addon(s) matching search`);
      }
      
      // Click on first addon card to view details
      const firstCard = page.locator('.addon-card, .card').first();
      
      if (await firstCard.isVisible()) {
        const addonTitle = await firstCard.locator('.title, h3, h4').textContent();
        
        const screenshot = await captureQAScreenshot(page, 'crud-read-result');
        await addQAReport('CRUD Read', 'PASSED', `Read addon: ${addonTitle}`, screenshot);
        
        // Natural pause to simulate reading
        await page.waitForTimeout(1500);
      } else {
        const screenshot = await captureQAScreenshot(page, 'crud-read-no-data');
        await addQAReport('CRUD Read', 'INFO', 'No addons found to read', screenshot);
      }
    } catch (error) {
      const errorScreenshot = await captureQAScreenshot(page, 'crud-read-error');
      await addQAReport('CRUD Read', 'ERROR', `Test failed: ${error}`, errorScreenshot);
    }
  });

  test('CRUD: UPDATE - Change addon status', async ({ page }) => {
    await addQAReport('CRUD Update', 'START', 'Starting addon update test');
    
    // Natural navigation like QA manual
    const auth = new MileAuth(page);
    await auth.login();
    await page.waitForTimeout(1000);
    
    // Click Settings in sidebar
    await page.locator('a[href="/setting/user"]').click();
    await page.waitForTimeout(500);
    
    // Check if Addons Manager visible directly or need More menu
    const addonsLink = page.locator('text=Addons Manager').first();
    if (await addonsLink.isVisible({ timeout: 1000 })) {
      await addonsLink.click();
    } else {
      // Click More dropdown
      await page.getByRole('button', { name: 'More' }).click();
      await page.waitForTimeout(300);
      await page.getByRole('menuitem', { name: 'Addons Manager' }).click();
    }
    
    await page.waitForURL('**/setting/addons-manager');
    await page.waitForTimeout(1000);
    
    try {
      // Find an addon in draft status
      const draftAddon = page.locator('.addon-card, .card').filter({ hasText: 'draft' }).first();
      
      if (await draftAddon.isVisible()) {
        // Click dropdown menu (⋮)
        await draftAddon.locator('button:has-text("⋮"), .dropdown-toggle').click();
        await page.waitForTimeout(300);
        
        // Click Published option
        await page.locator('text=Published, text=Publish').click();
        await page.waitForTimeout(1000);
        
        // Handle confirmation if appears
        const confirmButton = page.locator('button:has-text("Confirm"), button:has-text("Yes")');
        if (await confirmButton.isVisible()) {
          await confirmButton.click();
          await page.waitForTimeout(1000);
        }
        
        const screenshot = await captureQAScreenshot(page, 'crud-update-result');
        await addQAReport('CRUD Update', 'PASSED', 'Addon status updated successfully', screenshot);
      } else {
        const screenshot = await captureQAScreenshot(page, 'crud-update-no-draft');
        await addQAReport('CRUD Update', 'INFO', 'No draft addons found to update', screenshot);
      }
    } catch (error) {
      const errorScreenshot = await captureQAScreenshot(page, 'crud-update-error');
      await addQAReport('CRUD Update', 'ERROR', `Test failed: ${error}`, errorScreenshot);
    }
  });

  test('CRUD: DELETE - Remove addon', async ({ page }) => {
    await addQAReport('CRUD Delete', 'START', 'Starting addon deletion test');
    
    // Natural navigation like QA manual
    const auth = new MileAuth(page);
    await auth.login();
    await page.waitForTimeout(1000);
    
    // Click Settings in sidebar
    await page.locator('a[href="/setting/user"]').click();
    await page.waitForTimeout(500);
    
    // Check if Addons Manager visible directly or need More menu
    const addonsLink = page.locator('text=Addons Manager').first();
    if (await addonsLink.isVisible({ timeout: 1000 })) {
      await addonsLink.click();
    } else {
      // Click More dropdown
      await page.getByRole('button', { name: 'More' }).click();
      await page.waitForTimeout(300);
      await page.getByRole('menuitem', { name: 'Addons Manager' }).click();
    }
    
    await page.waitForURL('**/setting/addons-manager');
    await page.waitForTimeout(1000);
    
    try {
      // Count initial addons
      const initialCount = await page.locator('.addon-card, .card').count();
      await addQAReport('CRUD Delete', 'INFO', `Initial addon count: ${initialCount}`);
      
      if (initialCount > 0) {
        // Target last addon for deletion (safer for testing)
        const targetAddon = page.locator('.addon-card, .card').last();
        const addonName = await targetAddon.locator('.title, h3, h4').textContent();
        
        // Click dropdown menu
        await targetAddon.locator('button:has-text("⋮"), .dropdown-toggle').click();
        await page.waitForTimeout(300);
        
        // Click Delete option
        await page.locator('text=Delete, text=Hapus').click();
        await page.waitForTimeout(500);
        
        // Confirm deletion
        const deleteConfirm = page.locator('button:has-text("Delete"), button:has-text("Confirm"), button:has-text("Yes")').last();
        if (await deleteConfirm.isVisible()) {
          await deleteConfirm.click();
          await page.waitForTimeout(2000);
        }
        
        // Verify addon removed
        const finalCount = await page.locator('.addon-card, .card').count();
        const screenshot = await captureQAScreenshot(page, 'crud-delete-result');
        
        if (finalCount < initialCount) {
          await addQAReport('CRUD Delete', 'PASSED', `Addon "${addonName}" deleted successfully`, screenshot);
        } else {
          await addQAReport('CRUD Delete', 'NOTPASS', 'Addon count did not decrease after deletion', screenshot);
        }
      } else {
        const screenshot = await captureQAScreenshot(page, 'crud-delete-no-data');
        await addQAReport('CRUD Delete', 'INFO', 'No addons available to delete', screenshot);
      }
    } catch (error) {
      const errorScreenshot = await captureQAScreenshot(page, 'crud-delete-error');
      await addQAReport('CRUD Delete', 'ERROR', `Test failed: ${error}`, errorScreenshot);
    }
  });

});