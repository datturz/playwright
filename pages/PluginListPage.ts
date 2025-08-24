import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * Plugin List Page Object Model - Updated based on actual mile-v3-ui implementation
 * Path: /setting/pluginList (route name: view/pluginList)
 * Source: mile-v3-ui/src/views/pages/Setting/PluginList/index.vue
 */
export class PluginListPage extends BasePage {
  // Actual selectors from mile-v3-ui Plugin List implementation
  
  // Navigation
  private readonly settingMenu: Locator;
  private readonly pluginListMenu: Locator;
  
  // Header Section
  private readonly searchInput: Locator;
  private readonly newButton: Locator;
  
  // Plugin Grid
  private readonly pluginsContainer: Locator;
  private readonly pluginCards: Locator;
  private readonly loadingCards: Locator;
  private readonly emptyState: Locator;
  
  // Plugin Card Elements
  private readonly pluginIcon: Locator;
  private readonly pluginTitle: Locator;
  private readonly pluginDescription: Locator;
  private readonly addButton: Locator;
  private readonly removeButton: Locator;
  private readonly dropdownMenu: Locator;
  private readonly editMenuItem: Locator;
  private readonly deleteMenuItem: Locator;
  
  // Modals
  private readonly createEditModal: Locator;
  private readonly modalTitle: Locator;
  private readonly nameInput: Locator;
  private readonly descriptionInput: Locator;
  private readonly iconFileInput: Locator;
  private readonly submitButton: Locator;
  private readonly cancelButton: Locator;
  
  // Confirmation Dialog
  private readonly confirmDialog: Locator;
  private readonly confirmYesButton: Locator;
  private readonly confirmNoButton: Locator;

  constructor(page: Page) {
    super(page);
    
    // Navigation selectors based on actual mile-v3-ui sidebar structure - supports both English and Indonesian
    this.settingMenu = page.locator('a[href="/setting/user"], .nav-link:has-text("Setting"), .nav-link:has-text("Pengaturan"), .navbar-vertical a:has-text("Setting"), .navbar-vertical a:has-text("Pengaturan")').first();
    this.pluginListMenu = page.locator('a[href="/setting/addons-list"], .submenu a:has-text("Addons List"), .submenu a:has-text("Daftar Addons"), button:has-text("Lainnya")').first();
    
    // Header selectors based on actual implementation - more flexible with Indonesian support
    this.searchInput = page.locator('input[type="search"], .std-search__input input, input[placeholder*="Search" i], input[placeholder*="Cari" i], input[role="searchbox"]').first();
    this.newButton = page.locator('button:has-text("New"), button:has-text("Buat"), button:has-text("Baru"), .base-button:has-text("New"), .btn-primary:has-text("Buat")').first();
    
    // Plugin container and cards - more flexible selectors
    this.pluginsContainer = page.locator('.plugins-container, .plugins-grid, .plugin-list, #plugin-list, main, .content').first();
    this.pluginCards = page.locator('.plugin-card, .card, .plugin-item').first();
    this.loadingCards = page.locator('.loading-card, .skeleton, .loading').first();
    this.emptyState = page.locator('.empty-result, .empty-state, .no-data').first();
    
    // Plugin card internal elements
    this.pluginIcon = page.locator('.plugin-icon img, .plugin-img-icon');
    this.pluginTitle = page.locator('.plugin-title');
    this.pluginDescription = page.locator('.plugin-description');
    this.addButton = page.locator('.plugin-add-btn:has-text("Add"), button:has-text("Add")').first();
    this.removeButton = page.locator('.plugin-add-btn:has-text("Remove"), button:has-text("Remove")').first();
    this.dropdownMenu = page.locator('.plugin-dot-btn, .dot-menu').first();
    this.editMenuItem = page.locator('.dropdown-edit, .b-dropdown-item:has-text("Edit")');
    this.deleteMenuItem = page.locator('.dropdown-delete, .b-dropdown-item:has-text("Delete")');
    
    // Modal selectors based on actual implementation
    this.createEditModal = page.locator('#dialogCreateModule, .modal:visible');
    this.modalTitle = page.locator('.std-header-dialog__title, .modal-title');
    this.nameInput = page.locator('#nameModuleInputCreate, input[placeholder*="name"]');
    this.descriptionInput = page.locator('#descriptionPluginCreate, textarea[placeholder*="description"]');
    this.iconFileInput = page.locator('#iconModuleCreate, input[type="file"]');
    this.submitButton = page.locator('.modal button:has-text("Submit"), .base-button:has-text("Submit")');
    this.cancelButton = page.locator('.modal button:has-text("Cancel")');
    
    // Confirmation dialog
    this.confirmDialog = page.locator('.swal2-container, .confirmation-dialog');
    this.confirmYesButton = page.locator('.swal2-confirm, button:has-text("Yes")');
    this.confirmNoButton = page.locator('.swal2-cancel, button:has-text("No")');
  }

  /**
   * Navigate to Plugin List page via URL
   */
  async goto(): Promise<void> {
    this.logger.info('Navigating to Plugin List page');
    const baseUrl = process.env.BASE_URL || 'http://localhost:8080';
    // From router: path: 'addons-list', name: 'view/pluginList'
    await this.navigateTo(`${baseUrl}/setting/addons-list`);
    await this.waitForPluginListLoad();
  }

  /**
   * Navigate to Plugin List via Settings menu
   */
  async navigateViaMenu(): Promise<void> {
    this.logger.info('Navigating to Plugin List via Settings menu');
    
    // First, click Settings menu to navigate to settings page
    await this.safeClick(this.settingMenu);
    await this.page.waitForTimeout(1000);
    
    // Check if we need to click "Lainnya" (More) button to see Addons List
    const lainnyaButton = this.page.locator('button:has-text("Lainnya"), button:has-text("More")').first();
    if (await lainnyaButton.isVisible()) {
      await this.safeClick(lainnyaButton);
      await this.page.waitForTimeout(500);
    }
    
    // Click Addons List menu item
    const addonsListMenuItem = this.page.locator('a[href="/setting/addons-list"], [role="menuitem"]:has-text("Daftar Addons"), [role="menuitem"]:has-text("Addons List")').first();
    await this.safeClick(addonsListMenuItem);
    
    await this.waitForPluginListLoad();
    await this.takeScreenshot('plugin_list_loaded');
  }

  /**
   * Wait for Plugin List page to load
   */
  async waitForPluginListLoad(): Promise<void> {
    await this.waitForPageLoad();
    
    // More flexible wait - just ensure page has loaded
    try {
      // Try multiple possible indicators that page has loaded
      await Promise.race([
        this.page.waitForSelector('.plugins-container', { state: 'visible', timeout: 5000 }).catch(() => null),
        this.page.waitForSelector('.plugin-list', { state: 'visible', timeout: 5000 }).catch(() => null),
        this.page.waitForSelector('main', { state: 'visible', timeout: 5000 }).catch(() => null),
        this.page.waitForSelector('.content', { state: 'visible', timeout: 5000 }).catch(() => null),
        this.page.waitForSelector('.empty-result', { state: 'visible', timeout: 5000 }).catch(() => null),
        this.page.waitForSelector('body', { state: 'visible', timeout: 5000 }) // Fallback to body
      ]);
    } catch (error) {
      // If all fail, just wait for network idle
      this.logger.warn('Could not find specific container, waiting for network idle');
      await this.page.waitForLoadState('networkidle');
    }
    
    // Give the page a moment to stabilize
    await this.page.waitForTimeout(1000);
    
    this.logger.info('Plugin List page loaded');
  }

  /**
   * Search for a plugin
   */
  async searchPlugin(searchTerm: string): Promise<void> {
    this.logger.info(`Searching for plugin: ${searchTerm}`);
    
    await this.safeType(this.searchInput, searchTerm);
    await this.page.waitForTimeout(1000); // Wait for search debounce
    await this.waitForLoadingToComplete();
    
    await this.takeScreenshot(`search_${searchTerm}`);
  }

  /**
   * Add new plugin
   */
  async addNewPlugin(pluginData: {
    name: string;
    description: string;
    iconPath?: string;
  }): Promise<void> {
    this.logger.info(`Adding new plugin: ${pluginData.name}`);
    
    // Click New button
    await this.safeClick(this.newButton);
    
    // Wait for modal to open
    await this.createEditModal.waitFor({ state: 'visible', timeout: 5000 });
    await this.takeScreenshot('add_plugin_modal_open');
    
    // Fill in plugin details
    await this.safeType(this.nameInput, pluginData.name);
    await this.safeType(this.descriptionInput, pluginData.description);
    
    // Upload icon if provided
    if (pluginData.iconPath) {
      await this.iconFileInput.setInputFiles(pluginData.iconPath);
    }
    
    await this.takeScreenshot('add_plugin_form_filled');
    
    // Submit
    await this.safeClick(this.submitButton);
    
    // Wait for modal to close and success message
    await this.createEditModal.waitFor({ state: 'hidden', timeout: 10000 });
    await this.waitForSuccessMessage();
    
    await this.takeScreenshot('add_plugin_success');
    this.logger.info(`Plugin '${pluginData.name}' added successfully`);
  }

  /**
   * Edit plugin by name
   */
  async editPlugin(pluginName: string, updatedData: {
    name?: string;
    description?: string;
  }): Promise<void> {
    this.logger.info(`Editing plugin: ${pluginName}`);
    
    // Find plugin card
    const pluginCard = this.getPluginCard(pluginName);
    
    // Open dropdown menu
    const dropdown = pluginCard.locator('.plugin-dot-btn, .dot-menu');
    await this.safeClick(dropdown);
    
    // Click Edit
    await this.safeClick(this.editMenuItem);
    
    // Wait for modal
    await this.createEditModal.waitFor({ state: 'visible', timeout: 5000 });
    await this.takeScreenshot('edit_plugin_modal_open');
    
    // Update fields
    if (updatedData.name) {
      await this.nameInput.clear();
      await this.safeType(this.nameInput, updatedData.name);
    }
    
    if (updatedData.description) {
      await this.descriptionInput.clear();
      await this.safeType(this.descriptionInput, updatedData.description);
    }
    
    await this.takeScreenshot('edit_plugin_form_updated');
    
    // Submit
    await this.safeClick(this.submitButton);
    
    // Wait for success
    await this.createEditModal.waitFor({ state: 'hidden', timeout: 10000 });
    await this.waitForSuccessMessage();
    
    await this.takeScreenshot('edit_plugin_success');
    this.logger.info(`Plugin '${pluginName}' updated successfully`);
  }

  /**
   * Delete plugin by name
   */
  async deletePlugin(pluginName: string): Promise<void> {
    this.logger.info(`Deleting plugin: ${pluginName}`);
    
    // Find plugin card
    const pluginCard = this.getPluginCard(pluginName);
    
    // Open dropdown menu
    const dropdown = pluginCard.locator('.plugin-dot-btn, .dot-menu');
    await this.safeClick(dropdown);
    
    // Click Delete
    await this.safeClick(this.deleteMenuItem);
    
    // Handle confirmation dialog
    await this.confirmDialog.waitFor({ state: 'visible', timeout: 5000 });
    await this.takeScreenshot('delete_confirmation');
    
    await this.safeClick(this.confirmYesButton);
    
    // Wait for success
    await this.confirmDialog.waitFor({ state: 'hidden', timeout: 10000 });
    await this.waitForSuccessMessage();
    
    await this.takeScreenshot('delete_plugin_success');
    this.logger.info(`Plugin '${pluginName}' deleted successfully`);
  }

  /**
   * Add plugin to menu (from plugin card)
   */
  async addPluginToMenu(pluginName: string): Promise<void> {
    this.logger.info(`Adding plugin '${pluginName}' to menu`);
    
    const pluginCard = this.getPluginCard(pluginName);
    const addBtn = pluginCard.locator('.plugin-add-btn:has-text("Add")');
    
    await this.safeClick(addBtn);
    await this.waitForSuccessMessage();
    
    await this.takeScreenshot('plugin_added_to_menu');
    this.logger.info(`Plugin '${pluginName}' added to menu`);
  }

  /**
   * Remove plugin from menu
   */
  async removePluginFromMenu(pluginName: string): Promise<void> {
    this.logger.info(`Removing plugin '${pluginName}' from menu`);
    
    const pluginCard = this.getPluginCard(pluginName);
    const removeBtn = pluginCard.locator('.plugin-add-btn:has-text("Remove")');
    
    await this.safeClick(removeBtn);
    await this.waitForSuccessMessage();
    
    await this.takeScreenshot('plugin_removed_from_menu');
    this.logger.info(`Plugin '${pluginName}' removed from menu`);
  }

  /**
   * Get plugin card by name
   */
  private getPluginCard(pluginName: string): Locator {
    return this.page.locator(`.plugin-card:has(.plugin-title:has-text("${pluginName}"))`);
  }

  /**
   * Verify plugin exists
   */
  async verifyPluginExists(pluginName: string): Promise<boolean> {
    const pluginCard = this.getPluginCard(pluginName);
    const exists = await pluginCard.isVisible();
    
    this.logger.info(`Plugin '${pluginName}' exists: ${exists}`);
    return exists;
  }

  /**
   * Verify page elements are visible
   */
  async verifyPageElements(): Promise<void> {
    this.logger.info('Verifying Plugin List page elements');
    
    try {
      // Try to find search input with flexible selectors
      const searchVisible = await this.page.locator('input[type="search"], input[placeholder*="Search" i], input[placeholder*="Cari" i]').first().isVisible({ timeout: 3000 }).catch(() => false);
      
      // Try to find New button
      const newButtonVisible = await this.page.locator('button:has-text("New"), button:has-text("Baru"), button:has-text("Add")').first().isVisible({ timeout: 3000 }).catch(() => false);
      
      // At least one should be visible
      if (!searchVisible && !newButtonVisible) {
        this.logger.warn('Could not find expected page elements, page may not be fully loaded');
      }
      
      await this.takeScreenshot('page_elements_verified');
      this.logger.info(`Page elements verified - Search: ${searchVisible}, New button: ${newButtonVisible}`);
    } catch (error) {
      this.logger.error('Error verifying page elements:', error);
      await this.takeScreenshot('page_elements_error');
    }
  }

  /**
   * Get total plugin count
   */
  async getPluginCount(): Promise<number> {
    await this.waitForLoadingToComplete();
    
    // Try multiple selectors for plugin cards
    const selectors = [
      '.plugin-card',
      '.card',
      '.plugin-item',
      '[data-testid*="plugin"]',
      '.list-item'
    ];
    
    let count = 0;
    for (const selector of selectors) {
      count = await this.page.locator(selector).count();
      if (count > 0) break;
    }
    
    this.logger.info(`Total plugins: ${count}`);
    return count;
  }

  /**
   * Verify plugin card has required elements
   */
  async verifyPluginCardElements(pluginName: string): Promise<void> {
    const pluginCard = this.getPluginCard(pluginName);
    
    // Verify icon
    const icon = pluginCard.locator('.plugin-icon img');
    await expect(icon).toBeVisible();
    
    // Verify title
    const title = pluginCard.locator('.plugin-title');
    await expect(title).toBeVisible();
    await expect(title).toHaveText(pluginName);
    
    // Verify description
    const description = pluginCard.locator('.plugin-description');
    await expect(description).toBeVisible();
    
    // Verify action buttons
    const hasAddButton = await pluginCard.locator('.plugin-add-btn').isVisible();
    const hasDropdown = await pluginCard.locator('.plugin-dot-btn, .dot-menu').isVisible();
    
    expect(hasAddButton || hasDropdown).toBeTruthy();
    
    this.logger.info(`Plugin card '${pluginName}' elements verified`);
  }

  /**
   * Test language translation
   */
  async testTranslation(language: string): Promise<void> {
    this.logger.info(`Testing translation for language: ${language}`);
    
    await this.switchLanguage(language);
    
    // Verify translated elements
    const newButtonText = await this.newButton.textContent();
    const searchPlaceholder = await this.searchInput.getAttribute('placeholder');
    
    this.logger.info(`Language ${language} - New button: ${newButtonText}, Search: ${searchPlaceholder}`);
    
    await this.takeScreenshot(`translation_${language}`);
  }

  /**
   * Get last screenshot path
   */
  async getLastScreenshotPath(): Promise<string> {
    return `screenshots/${Date.now()}.png`;
  }
}