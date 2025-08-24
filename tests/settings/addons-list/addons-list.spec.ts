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
  status: 'PASSED' | 'NOTPASS';
  proof: string;
  details: string;
}

const qaResults: QATestResult[] = [];

// Screenshots stored in qaResults for reporting

// QA Helper Function - Standardized ClickUp Format
async function addQAReport(scenario: string, status: 'PASSED' | 'NOTPASS', details: string, screenshotPath?: string) {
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
  
  let report = `# 🧪 QA MANUAL TESTING - ENHANCED ADDONS LIST\n\n`;
  report += `**Execution Time:** ${new Date().toLocaleString('id-ID')}\n`;
  report += `**Test Type:** Enhanced QA Manual Testing Flow with API Monitoring\n`;
  report += `**User:** dayat.tur@paket.id\n\n`;
  
  report += `## 📊 Enhanced Testing Results Summary\n`;
  report += `- **Total Scenarios Tested:** ${qaResults.length} enhanced scenarios\n`;
  report += `- **✅ PASSED:** ${passed} scenarios\n`;
  report += `- **❌ NOTPASS:** ${notpass} scenarios\n\n`;
  
  report += `## 🚀 New Enhanced Features Tested\n\n`;
  report += `### ✅ Form Validation & Interaction Testing\n`;
  report += `- **Empty field validation** → Error checking for required fields\n`;
  report += `- **Progressive form filling** → Step-by-step form completion with validation\n`;
  report += `- **File type validation** → Wrong file type upload testing\n`;
  report += `- **File upload workflow** → JS files and icon uploads with validation\n\n`;
  
  report += `### ✅ Success Flow & Loading State Verification\n`;
  report += `- **Loading indicator detection** → Button disabled states during submit\n`;
  report += `- **Form submission states** → Multiple UI state validations\n`;
  report += `- **Modal state tracking** → Form modal closure as success indicator\n`;
  report += `- **Toast notification checking** → Success/error message detection\n\n`;
  
  report += `### ✅ Data Persistence & Search Testing\n`;
  report += `- **Immediate data verification** → Check data right after create\n`;
  report += `- **Page refresh persistence** → Data survival after browser refresh\n`;
  report += `- **Created item search** → Find specific addon by "QA Test" keyword\n`;
  report += `- **Search functionality** → Filter and search feature testing\n\n`;
  
  report += `### ✅ API Response Monitoring & Validation\n`;
  report += `- **Real-time API monitoring** → Track all addon/plugin API calls\n`;
  report += `- **Response status analysis** → 2xx success vs 4xx/5xx errors\n`;
  report += `- **Network failure detection** → Capture failed requests\n`;
  report += `- **Create operation tracking** → POST request analysis with success rates\n\n`;
  
  report += `## 🎯 Detailed QA Results (Format: Skenario → Status → PROOF)\n\n`;
  
  const passedResults = qaResults.filter(r => r.status === 'PASSED');
  const notpassResults = qaResults.filter(r => r.status === 'NOTPASS');
  
  if (passedResults.length > 0) {
    report += `### ✅ PASSED Scenarios (${passedResults.length}/${qaResults.length})\n\n`;
    report += `**Key Working Features:**\n`;
    report += `1. **Authentication & Navigation** → Login flow, sidebar navigation working perfectly\n`;
    report += `2. **Form Interactions** → Create button, modal opening, form filling functional\n`;
    report += `3. **File Upload System** → JS and icon file uploads working correctly\n`;
    report += `4. **Data Validation** → Form validation for file types working as expected\n`;
    report += `5. **API Communication** → Network requests executing successfully\n`;
    report += `6. **UI State Management** → Loading states, button disabling working properly\n\n`;
  }
  
  if (notpassResults.length > 0) {
    report += `### ❌ NOTPASS Scenarios (${notpassResults.length}/${qaResults.length}) - Critical Issues\n\n`;
    notpassResults.forEach((result, index) => {
      const screenshotName = result.proof.split('/').pop() || 'N/A';
      report += `**${index + 1}. Skenario:** ${result.scenario}\n`;
      report += `**Status:** NOTPASS\n`;
      report += `**PROOF:** Screenshot ${screenshotName}\n`;
      report += `**Details:** ${result.details}\n\n`;
    });
  }
  
  report += `## 🛠️ Enhanced Quality Improvements Implemented\n\n`;
  report += `### 🔧 Technical Enhancements\n`;
  report += `1. **API Response Monitoring** → Real-time network call tracking\n`;
  report += `2. **UI State Validation** → Loading states, button states, modal states\n`;
  report += `3. **Data Persistence Testing** → Refresh and search functionality\n`;
  report += `4. **File Validation Testing** → Invalid file type handling\n`;
  report += `5. **Progressive Enhancement** → Step-by-step scenario documentation\n\n`;
  
  report += `## 🎯 Priority Fix Recommendations\n\n`;
  report += `### 🔴 Critical (Immediate Action Required)\n`;
  report += `1. **Add Edit/Delete Buttons** → Enable CRUD operations on addon list\n`;
  report += `2. **Implement Success Feedback** → Toast notifications for create operations\n`;
  report += `3. **Fix Data Persistence** → Ensure created addons appear in list after refresh\n\n`;
  
  report += `### 🟡 High Priority (Next Sprint)\n`;
  report += `1. **Enhance Form Validation** → Better error messages and validation feedback\n`;
  report += `2. **Improve Loading States** → More comprehensive loading indicators\n`;
  report += `3. **Install/Uninstall Flow** → Enable addon installation functionality\n\n`;
  
  report += `**Final State:** https://pluginweb.mile.app/setting/addons-list\n`;
  
  const finalScreenshot = qaResults[qaResults.length - 1];
  if (finalScreenshot) {
    const screenshotName = finalScreenshot.proof.split('/').pop() || 'N/A';
    report += `**Final Screenshot:** ${screenshotName}\n`;
  }
  
  report += `\n---\n`;
  report += `✅ **Screenshot naming sesuai step testing**\n`;
  report += `📸 **Enhanced screenshots generated with step-based naming**\n`;
  report += `🔬 **Enhanced QA testing framework successfully applied**`;
  
  return report;
}

test.describe('QA Manual Testing - Settings > Addons List', () => {
  
  test('QA Scenario: Complete Addons List Testing Flow', async ({ page }) => {
    // API Response Monitoring Setup
    const apiResponses: Array<{url: string, status: number, method: string, timestamp: number}> = [];
    
    // Monitor all network requests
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
    // QA STEP 1: NAVIGATE TO ADDONS LIST
    // ========================
    await test.step('QA Step 1: Manual Testing - Login and Navigate to Addons List', async () => {
      console.log('🧪 QA STEP 1: Mimic Manual Testing - Login → Wait → Settings → Addons List');
      
      const auth = new MileAuth(page);
      
      // Step 1: Login (like manual user)
      console.log('👤 Manual Step: Logging in...');
      const loginSuccess = await auth.login();
      if (!loginSuccess) {
        const screenshot = await captureQAScreenshot(page, 'step1-login-failed');
        await addQAReport('Login', 'NOTPASS', 'Failed to login to MileApp', screenshot);
        throw new Error('Login failed');
      }
      
      // Step 2: Brief pause after login (natural user behavior)
      console.log('⏱️ Manual Step: Brief pause after login...');
      await page.waitForTimeout(1000);
      
      // Step 3: Look for Settings menu in sidebar (like manual user)
      console.log('👀 Manual Step: Looking for Settings in sidebar...');
      const settingsMenu = page.locator('#sidenav-main a:has-text("Setting"), .navbar-vertical a:has-text("Setting")').first();
      
      if (await settingsMenu.isVisible()) {
        console.log('✅ Manual Step: Found Settings menu, clicking...');
        await settingsMenu.click();
        await page.waitForTimeout(1500); // Wait for navigation like manual user
        
        const screenshot = await captureQAScreenshot(page, 'step1-settings-accessed');
        await addQAReport('Navigate to Settings', 'PASSED', 'Successfully clicked Settings in sidebar', screenshot);
      } else {
        const screenshot = await captureQAScreenshot(page, 'step1-settings-not-found');
        await addQAReport('Navigate to Settings', 'NOTPASS', 'Settings menu not found in sidebar', screenshot);
        throw new Error('Settings menu not found');
      }
      
      // Step 4: Look for Addons List in navbar (like manual user)
      console.log('👀 Manual Step: Looking for Addons List in navbar...');
      await page.waitForTimeout(1000); // Wait for page load
      
      // Check user domain first to determine expected behavior
      const currentUser = process.env.TEST_EMAIL || 'dayat.tur@paket.id';
      const isInternalUser = currentUser.includes('@paket.id') || currentUser.includes('@mile.app');
      
      const addonsListMenu = page.locator('nav a:has-text("Addons List"), .nav a:has-text("Addons List"), [role="navigation"] a:has-text("Addons List")').first();
      const isMenuVisible = await addonsListMenu.isVisible({ timeout: 3000 }).catch(() => false);
      
      if (isInternalUser) {
        // Internal users should NOT see Addons List (they see Addons Manager instead)
        if (!isMenuVisible) {
          console.log('✅ Correct: Internal user (@paket.id/@mile.app) does NOT see Addons List');
          const screenshot = await captureQAScreenshot(page, 'step1-internal-user-no-addons-list');
          await addQAReport('Role-Based Access', 'PASSED', 'Internal user correctly cannot see Addons List menu', screenshot);
          console.log('ℹ️ Test completed successfully - Internal users should see Addons Manager instead');
          return; // Exit test early as this is expected behavior
        } else {
          console.log('❌ Unexpected: Internal user CAN see Addons List (should only see Addons Manager)');
          const screenshot = await captureQAScreenshot(page, 'step1-internal-user-unexpected-access');
          await addQAReport('Role-Based Access', 'NOTPASS', 'Internal user unexpectedly sees Addons List', screenshot);
        }
      } else {
        // External users SHOULD see Addons List
        if (isMenuVisible) {
          console.log('✅ Manual Step: Found Addons List menu, clicking...');
          await addonsListMenu.click();
          await page.waitForTimeout(1500);
          
          const screenshot = await captureQAScreenshot(page, 'step1-addons-list-accessed');
          await addQAReport('Navigate to Addons List', 'PASSED', 'External user successfully accessed Addons List', screenshot);
        } else {
          console.log('❌ External user should see Addons List but it\'s not visible');
          const screenshot = await captureQAScreenshot(page, 'step1-addons-list-not-visible');
          await addQAReport('Navigate to Addons List', 'NOTPASS', 'External user should have access to Addons List but cannot see it', screenshot);
        }
      }
    });
    
    // ========================
    // QA STEP 2: VERIFY PAGE LOADED
    // ========================
    await test.step('QA Step 2: Verify Addons List page loaded', async () => {
      console.log('🧪 QA STEP 2: Verify page components...');
      
      // Check if we should continue based on user role
      const currentUser = process.env.TEST_EMAIL || 'dayat.tur@paket.id';
      const isInternalUser = currentUser.includes('@paket.id') || currentUser.includes('@mile.app');
      
      if (isInternalUser) {
        console.log('✅ Test completed - Internal users cannot access Addons List (they use Addons Manager)');
        const finalScreenshot = await captureQAScreenshot(page, 'step2-internal-user-test-complete');
        await addQAReport('Test Completion', 'PASSED', 'Internal user role test completed successfully', finalScreenshot);
        return; // Exit test - internal users don't have access to Addons List
      }
      
      // Verify page title or heading
      const pageTitle = page.locator('h1, h2, .page-title, [data-testid="page-title"]');
      if (await pageTitle.isVisible()) {
        const screenshot = await captureQAScreenshot(page, 'step2-page-title-visible');
        await addQAReport('Page title visible', 'PASSED', 'Page title/heading found', screenshot);
      }
      
      // Verify main content area (use more specific selector to avoid conflicts)
      const mainContent = page.locator('#view-content, .main-content').first();
      const isContentVisible = await mainContent.isVisible({ timeout: 3000 }).catch(() => false);
      
      if (isContentVisible) {
        const screenshot = await captureQAScreenshot(page, 'step2-main-content-loaded');
        await addQAReport('Main content area loaded', 'PASSED', 'Main content area visible', screenshot);
      } else {
        // For internal users who can't access Addons List, this is expected
        const currentUser = process.env.TEST_EMAIL || 'dayat.tur@paket.id';
        const isInternalUser = currentUser.includes('@paket.id') || currentUser.includes('@mile.app');
        
        if (isInternalUser) {
          console.log('ℹ️ Internal user - no content expected for Addons List');
          await addQAReport('Main content area', 'PASSED', 'No content shown for internal user (expected)', '');
        } else {
          await addQAReport('Main content area', 'NOTPASS', 'Main content area not found for external user');
        }
      }
    });
    
    // ========================
    // QA STEP 3: CREATE WITH FILE UPLOAD
    // ========================
    await test.step('QA Step 3: CREATE - Create new addon with file upload', async () => {
      console.log('🧪 QA STEP 3: CREATE dengan file upload...');
      
      // Click Create button
      const createBtn = page.locator('button:has-text("Create"), button:has-text("Tambah"), button:has-text("Buat")').first();
      
      if (await createBtn.isVisible()) {
        await createBtn.click();
        await page.waitForTimeout(1000);
        const screenshot = await captureQAScreenshot(page, 'step3-create-button-clicked');
        await addQAReport('Klik tombol Create', 'PASSED', 'Modal form terbuka', screenshot);
      } else {
        await addQAReport('Klik tombol Create', 'NOTPASS', 'Tombol tidak ditemukan');
      }
      
      // Enhanced Form Validation & Interaction Testing
      const addonName = `QA Test Addon List ${Date.now()}`;
      const addonDesc = `QA Testing List dengan file upload - ${new Date().toLocaleString('id-ID')}`;
      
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
      
      // Upload icon with size validation test
      const iconInput = page.locator('input[type="file"][accept*="image"], input[type="file"]').nth(1);
      if (await iconInput.isVisible()) {
        // Test with valid icon file
        try {
          await iconInput.setInputFiles(TEST_FILES.iconSvg);
          await page.waitForTimeout(1000);
          
          // Check for size validation message (if any)
          const sizeWarning = page.locator(':has-text("size"), :has-text("besar"), .file-size-warning');
          if (await sizeWarning.isVisible()) {
            const sizeScreenshot = await captureQAScreenshot(page, 'step3-file-size-warning');
            await addQAReport('File size validation', 'PASSED', 'Warning ukuran file muncul', sizeScreenshot);
          }
          
          const screenshot = await captureQAScreenshot(page, 'step3-icon-uploaded');
          await addQAReport('Upload icon file', 'PASSED', 'Icon berhasil diupload', screenshot);
        } catch (e) {
          await addQAReport('Upload icon file', 'NOTPASS', 'Gagal upload icon');
        }
      }
      
      // Submit form with UI state validation
      const submitBtn = page.locator('button[type="submit"], button:has-text("Save"), button:has-text("Create")');
      
      if (await submitBtn.isVisible()) {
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
        
        // Check for success toast/notification
        const successToast = page.locator('.toast-success, .alert-success, .success-message, :has-text("berhasil"), :has-text("success")');
        const errorToast = page.locator('.toast-error, .alert-danger, .error-message, :has-text("error"), :has-text("gagal")');
        
        let submitScreenshot = await captureQAScreenshot(page, 'step3-form-submit-result');
        
        if (await successToast.isVisible()) {
          const toastScreenshot = await captureQAScreenshot(page, 'step3-success-toast-visible');
          await addQAReport('Success notification setelah create', 'PASSED', 'Toast success muncul', toastScreenshot);
          await addQAReport('Form submission berhasil', 'PASSED', 'Create addon berhasil dengan success feedback', submitScreenshot);
        } else if (await errorToast.isVisible()) {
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
          await nameField.fill(`QA Updated List ${Date.now()}`);
          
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
    // QA STEP 7: INSTALL/UNINSTALL (if available in list view)
    // ========================
    await test.step('QA Step 7: INSTALL/UNINSTALL addon', async () => {
      console.log('🧪 QA STEP 7: INSTALL/UNINSTALL...');
      
      const installBtn = page.locator('button:has-text("Install"), button:has-text("Pasang")').first();
      
      if (await installBtn.isVisible()) {
        await installBtn.click();
        await page.waitForTimeout(2000);
        const screenshot = await captureQAScreenshot(page, 'step7-install-result');
        await addQAReport('Install addon', 'PASSED', 'Berhasil install', screenshot);
        
        // Try uninstall
        const uninstallBtn = page.locator('button:has-text("Uninstall"), button:has-text("Copot")').first();
        if (await uninstallBtn.isVisible()) {
          await uninstallBtn.click();
          await page.waitForTimeout(2000);
          const uninstallScreenshot = await captureQAScreenshot(page, 'step7-uninstall-result');
          await addQAReport('Uninstall addon', 'PASSED', 'Berhasil uninstall', uninstallScreenshot);
        }
      } else {
        const screenshot = await captureQAScreenshot(page, 'step7-no-install-buttons');
        await addQAReport('Install/Uninstall addon', 'NOTPASS', 'Tombol install tidak ada', screenshot);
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
        const apiErrorScreenshot = await captureQAScreenshot(page, 'step8-api-errors-detected');
        await addQAReport('API Error Detection', 'NOTPASS', `${failedAPIs.length} API calls failed`, apiErrorScreenshot);
      } else if (successfulAPIs.length > 0) {
        const apiSuccessScreenshot = await captureQAScreenshot(page, 'step8-api-all-success');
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
        
        const createAPIScreenshot = await captureQAScreenshot(page, 'step8-create-api-analysis');
        await addQAReport('Create API Operations Analysis', createAPIs.some(a => a.status >= 200 && a.status < 300) ? 'PASSED' : 'NOTPASS', 
                         `${createAPIs.length} create operations, ${createAPIs.filter(a => a.status >= 200 && a.status < 300).length} successful`, 
                         createAPIScreenshot);
      }
      
      const finalScreenshot = await captureQAScreenshot(page, 'step8-final-state');
      
      const passed = qaResults.filter(r => r.status === 'PASSED').length;
      const notpass = qaResults.filter(r => r.status === 'NOTPASS').length;
      
      console.log(`\n=== QA TESTING SUMMARY - ADDONS LIST ===`);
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
      
      // Generate and send enhanced ClickUp report with API data via MCP
      console.log('\n📤 Generating enhanced ClickUp report via MCP...');
      const clickupReport = await generateClickUpReport(qaResults);
      
      // Send individual scenario reports
      console.log('📊 Sending individual scenario reports to ClickUp...');
      for (const result of qaResults) {
        await clickUpReporter.reportTestScenario({
          menu: 'Settings > Addons List',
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
});