import * as fs from 'fs';
import * as path from 'path';

/**
 * Test Data Manager
 * Manages test data generation, storage, and cleanup
 */
export class TestDataManager {
  private static instance: TestDataManager;
  private testData: Map<string, any> = new Map();
  private cleanupData: string[] = [];

  private constructor() {
    this.loadTestData();
  }

  public static getInstance(): TestDataManager {
    if (!TestDataManager.instance) {
      TestDataManager.instance = new TestDataManager();
    }
    return TestDataManager.instance;
  }

  /**
   * Load test data from JSON files
   */
  private loadTestData(): void {
    try {
      const dataDir = path.resolve(__dirname, '../data');
      const testDataFile = path.join(dataDir, 'test-data.json');
      
      if (fs.existsSync(testDataFile)) {
        const data = JSON.parse(fs.readFileSync(testDataFile, 'utf8'));
        Object.entries(data).forEach(([key, value]) => {
          this.testData.set(key, value);
        });
      }
    } catch (error) {
      console.warn('Could not load test data file:', error);
    }
  }

  /**
   * Generate unique plugin name
   */
  public generatePluginName(prefix: string = 'TestPlugin'): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    const name = `${prefix}_${timestamp}_${random}`;
    
    // Add to cleanup list
    this.cleanupData.push(name);
    
    return name;
  }

  /**
   * Generate test user data
   */
  public generateUserData(): {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
  } {
    const timestamp = Date.now();
    return {
      email: `testuser_${timestamp}@mileapp.test`,
      password: 'TestPass123!',
      firstName: 'Test',
      lastName: `User${timestamp}`
    };
  }

  /**
   * Generate plugin data
   */
  public generatePluginData(overrides: any = {}): {
    name: string;
    description: string;
    version: string;
    status: string;
    category: string;
  } {
    const defaultData = {
      name: this.generatePluginName(),
      description: 'Test plugin created by automation framework',
      version: '1.0.0',
      status: 'active',
      category: 'utility'
    };

    return { ...defaultData, ...overrides };
  }

  /**
   * Get test configuration data
   */
  public getTestConfig(key: string): any {
    return this.testData.get(`config.${key}`);
  }

  /**
   * Get test user credentials
   */
  public getTestUserCredentials(userType: 'admin' | 'user' | 'viewer' = 'user'): {
    email: string;
    password: string;
  } {
    const users = this.testData.get('users') || {};
    return users[userType] || {
      email: process.env.TEST_USER_EMAIL || 'test@mileapp.com',
      password: process.env.TEST_USER_PASSWORD || 'TestPass123!'
    };
  }

  /**
   * Get localization test data
   */
  public getLocalizationData(): Record<string, any> {
    return this.testData.get('localization') || {
      languages: ['en', 'id', 'ja', 'th', 'vi', 'zh'],
      defaultLanguage: 'en'
    };
  }

  /**
   * Get API endpoints for testing
   */
  public getApiEndpoints(): Record<string, string> {
    const baseUrl = process.env.API_BASE_URL || 'http://localhost:8000';
    
    return {
      login: `${baseUrl}/api/auth/login`,
      plugins: `${baseUrl}/api/plugins`,
      users: `${baseUrl}/api/users`,
      dashboard: `${baseUrl}/api/dashboard`
    };
  }

  /**
   * Generate random string
   */
  public generateRandomString(length: number = 8): string {
    const charset = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    return result;
  }

  /**
   * Generate random email
   */
  public generateRandomEmail(domain: string = 'mileapp.test'): string {
    const username = this.generateRandomString(10).toLowerCase();
    return `${username}@${domain}`;
  }

  /**
   * Generate test file path
   */
  public generateTestFilePath(fileName: string): string {
    const testFilesDir = path.resolve(__dirname, '../fixtures/files');
    
    // Ensure directory exists
    if (!fs.existsSync(testFilesDir)) {
      fs.mkdirSync(testFilesDir, { recursive: true });
    }
    
    return path.join(testFilesDir, fileName);
  }

  /**
   * Create test file
   */
  public createTestFile(fileName: string, content: string = 'Test file content'): string {
    const filePath = this.generateTestFilePath(fileName);
    fs.writeFileSync(filePath, content);
    
    // Add to cleanup list
    this.cleanupData.push(filePath);
    
    return filePath;
  }

  /**
   * Get performance thresholds
   */
  public getPerformanceThresholds(): Record<string, number> {
    return this.testData.get('performance') || {
      pageLoadTime: 10000, // 10 seconds
      apiResponseTime: 5000, // 5 seconds
      elementLoadTime: 3000, // 3 seconds
      searchResponseTime: 2000 // 2 seconds
    };
  }

  /**
   * Store test result data
   */
  public storeTestResult(testName: string, result: any): void {
    const resultsDir = path.resolve(__dirname, '../reports/test-results');
    
    if (!fs.existsSync(resultsDir)) {
      fs.mkdirSync(resultsDir, { recursive: true });
    }
    
    const resultFile = path.join(resultsDir, `${testName}-${Date.now()}.json`);
    fs.writeFileSync(resultFile, JSON.stringify(result, null, 2));
  }

  /**
   * Get cleanup data list
   */
  public getCleanupData(): string[] {
    return [...this.cleanupData];
  }

  /**
   * Clear cleanup data
   */
  public clearCleanupData(): void {
    this.cleanupData = [];
  }

  /**
   * Add item to cleanup
   */
  public addToCleanup(item: string): void {
    this.cleanupData.push(item);
  }

  /**
   * Get browser configuration
   */
  public getBrowserConfig(): {
    headless: boolean;
    slowMo: number;
    timeout: number;
  } {
    return {
      headless: process.env.HEADLESS === 'true',
      slowMo: parseInt(process.env.SLOW_MO || '0'),
      timeout: parseInt(process.env.TIMEOUT || '30000')
    };
  }

  /**
   * Get environment-specific data
   */
  public getEnvironmentData(): {
    baseUrl: string;
    apiUrl: string;
    environment: string;
  } {
    const env = process.env.ENV || 'development';
    
    return {
      baseUrl: process.env.BASE_URL || 'http://localhost:8080',
      apiUrl: process.env.API_BASE_URL || 'http://localhost:8000',
      environment: env
    };
  }

  /**
   * Validate test data
   */
  public validateTestData(data: any, schema: any): boolean {
    // Simple validation - in real implementation, you might use a library like Joi
    try {
      if (schema.required) {
        for (const field of schema.required) {
          if (!data.hasOwnProperty(field)) {
            throw new Error(`Required field ${field} is missing`);
          }
        }
      }
      
      return true;
    } catch (error) {
      console.error('Test data validation failed:', error);
      return false;
    }
  }

  /**
   * Get screenshot configuration
   */
  public getScreenshotConfig(): {
    enabled: boolean;
    path: string;
    fullPage: boolean;
    quality: number;
  } {
    return {
      enabled: process.env.CAPTURE_SCREENSHOTS === 'true',
      path: process.env.SCREENSHOT_PATH || './screenshots',
      fullPage: true,
      quality: 90
    };
  }
}