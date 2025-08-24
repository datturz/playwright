import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';
import { Logger } from './Logger';
import { TestInfo } from '@playwright/test';

interface ClickUpComment {
  menu: string;
  scenario: string;
  status: 'Passed' | 'Not pass';
  proof?: Buffer | string;
  duration?: number;
  error?: string;
  timestamp?: string;
}

interface ClickUpConfig {
  apiToken: string;
  teamId: string;
  spaceId: string;
  listId: string;
  baseUrl: string;
}

/**
 * Test Reporter for ClickUp Integration
 * Reports test results to ClickUp with formatted comments and screenshot proofs
 */
export class TestReporter {
  private logger: Logger;
  private clickupConfig: ClickUpConfig;
  private screenshotDir: string;

  constructor() {
    this.logger = Logger.getInstance();
    this.screenshotDir = path.resolve(__dirname, '../screenshots');
    
    // Ensure screenshots directory exists
    if (!fs.existsSync(this.screenshotDir)) {
      fs.mkdirSync(this.screenshotDir, { recursive: true });
    }

    // Initialize ClickUp configuration
    this.clickupConfig = {
      apiToken: process.env.CLICKUP_API_TOKEN || '',
      teamId: process.env.CLICKUP_TEAM_ID || '',
      spaceId: process.env.CLICKUP_SPACE_ID || '',
      listId: process.env.CLICKUP_LIST_ID || '',
      baseUrl: 'https://api.clickup.com/api/v2'
    };

    // Validate ClickUp configuration
    if (!this.clickupConfig.apiToken) {
      this.logger.warn('ClickUp API token not configured. Test reporting will be limited.');
    }
  }

  /**
   * Report test scenario to ClickUp
   */
  public async reportScenario(comment: ClickUpComment): Promise<void> {
    try {
      this.logger.info(`Reporting scenario to ClickUp: ${comment.scenario}`);

      // Format comment for ClickUp
      const formattedComment = this.formatComment(comment);
      
      // Find or create task for test reporting
      const taskId = await this.findOrCreateTestTask(comment.menu);
      
      if (taskId) {
        // Add comment to task
        await this.addCommentToTask(taskId, formattedComment, comment.proof);
        
        // Update task status if needed
        await this.updateTaskStatus(taskId, comment.status);
        
        this.logger.logClickUpReport(taskId, comment);
      } else {
        this.logger.warn('Could not find or create ClickUp task for reporting');
      }
      
    } catch (error) {
      this.logger.error('Failed to report to ClickUp:', error);
    }
  }

  /**
   * Report test results from Playwright TestInfo
   */
  public async reportToClickUp(testInfo: TestInfo): Promise<void> {
    try {
      const testName = testInfo.title;
      const status = testInfo.status === 'passed' ? 'Passed' : 'Not pass';
      const duration = testInfo.duration;
      const error = testInfo.error?.message;

      // Extract menu and scenario from test name
      const { menu, scenario } = this.parseTestName(testName);

      // Get screenshot if available
      let proof: Buffer | undefined;
      const screenshots = testInfo.attachments.filter(att => att.contentType === 'image/png');
      if (screenshots.length > 0) {
        const screenshotPath = screenshots[screenshots.length - 1].path;
        if (screenshotPath && fs.existsSync(screenshotPath)) {
          proof = fs.readFileSync(screenshotPath);
        }
      }

      await this.reportScenario({
        menu,
        scenario,
        status,
        proof,
        duration,
        error,
        timestamp: new Date().toISOString()
      });

    } catch (error) {
      this.logger.error('Failed to report test info to ClickUp:', error);
    }
  }

  /**
   * Format comment for ClickUp
   */
  private formatComment(comment: ClickUpComment): string {
    const timestamp = comment.timestamp || new Date().toISOString();
    const duration = comment.duration ? ` (${comment.duration}ms)` : '';
    
    let formattedComment = `**Menu:** ${comment.menu}\n`;
    formattedComment += `**Skenario:** "${comment.scenario}"\n`;
    formattedComment += `**Status:** ${comment.status}${duration}\n`;
    formattedComment += `**Timestamp:** ${timestamp}\n`;
    
    if (comment.error) {
      formattedComment += `**Error:** ${comment.error}\n`;
    }
    
    if (comment.proof) {
      formattedComment += `**Proof:** Screenshot hasil testing terlampir\n`;
    }
    
    // Add automation signature
    formattedComment += `\n---\n*Automated by Playwright Test Framework* 🤖`;
    
    return formattedComment;
  }

  /**
   * Parse test name to extract menu and scenario
   */
  private parseTestName(testName: string): { menu: string; scenario: string } {
    // Default values
    let menu = 'Unknown';
    let scenario = testName;

    // Try to extract from test name patterns
    if (testName.includes('Plugin List') || testName.includes('PLG-')) {
      menu = 'Plugin List';
      
      // Extract scenario from test name
      const scenarioMatch = testName.match(/PLG-\d+:\s*(.+?)(?:\s+@|$)/);
      if (scenarioMatch) {
        scenario = scenarioMatch[1];
      }
    }
    
    // Add more menu patterns as needed
    // Example: Authentication tests
    if (testName.includes('Auth') || testName.includes('Login')) {
      menu = 'Authentication';
    }
    
    // Example: Dashboard tests
    if (testName.includes('Dashboard')) {
      menu = 'Dashboard';
    }

    return { menu, scenario };
  }

  /**
   * Find existing task or create new one for test reporting
   */
  private async findOrCreateTestTask(menu: string): Promise<string | null> {
    if (!this.clickupConfig.apiToken) {
      return null;
    }

    try {
      // Search for existing QA test task
      const taskName = `QA Test Report - ${menu} - ${new Date().toISOString().split('T')[0]}`;
      
      // First, try to find existing task
      const searchResponse = await this.makeClickUpRequest('GET', `/list/${this.clickupConfig.listId}/task`, {
        params: {
          include_closed: false
        }
      });

      // Look for existing task with similar name
      const existingTask = searchResponse.data.tasks?.find((task: any) => 
        task.name.includes(`QA Test Report - ${menu}`) && 
        task.name.includes(new Date().toISOString().split('T')[0])
      );

      if (existingTask) {
        return existingTask.id;
      }

      // Create new task if not found
      const createResponse = await this.makeClickUpRequest('POST', `/list/${this.clickupConfig.listId}/task`, {
        data: {
          name: taskName,
          description: `Automated QA test results for ${menu} functionality`,
          status: 'in progress',
          priority: 3,
          due_date: Date.now() + (24 * 60 * 60 * 1000), // Due tomorrow
          tags: ['qa', 'automated-testing', menu.toLowerCase().replace(' ', '-')]
        }
      });

      return createResponse.data.id;

    } catch (error) {
      this.logger.error('Error finding/creating ClickUp task:', error);
      return null;
    }
  }

  /**
   * Add comment to ClickUp task
   */
  private async addCommentToTask(taskId: string, comment: string, proof?: Buffer | string): Promise<void> {
    if (!this.clickupConfig.apiToken) {
      return;
    }

    try {
      // Upload screenshot as attachment if provided
      let attachmentUrl = '';
      if (proof) {
        attachmentUrl = await this.uploadScreenshot(taskId, proof);
      }

      // Add attachment reference to comment if upload was successful
      let finalComment = comment;
      if (attachmentUrl) {
        finalComment += `\n\n**Screenshot:** ${attachmentUrl}`;
      }

      await this.makeClickUpRequest('POST', `/task/${taskId}/comment`, {
        data: {
          comment_text: finalComment,
          notify_all: false
        }
      });

      this.logger.info(`Comment added to ClickUp task ${taskId}`);

    } catch (error) {
      this.logger.error('Error adding comment to ClickUp task:', error);
    }
  }

  /**
   * Upload screenshot to ClickUp
   */
  private async uploadScreenshot(taskId: string, screenshot: Buffer | string): Promise<string> {
    try {
      let imageBuffer: Buffer;
      
      if (typeof screenshot === 'string') {
        // If it's a file path
        if (fs.existsSync(screenshot)) {
          imageBuffer = fs.readFileSync(screenshot);
        } else {
          throw new Error('Screenshot file not found');
        }
      } else {
        imageBuffer = screenshot;
      }

      // Create form data
      const FormData = require('form-data');
      const form = new FormData();
      
      const filename = `screenshot_${Date.now()}.png`;
      form.append('attachment', imageBuffer, {
        filename,
        contentType: 'image/png'
      });

      const uploadResponse = await axios.post(
        `${this.clickupConfig.baseUrl}/task/${taskId}/attachment`,
        form,
        {
          headers: {
            'Authorization': this.clickupConfig.apiToken,
            ...form.getHeaders()
          }
        }
      );

      return uploadResponse.data.url || '';

    } catch (error) {
      this.logger.error('Error uploading screenshot to ClickUp:', error);
      return '';
    }
  }

  /**
   * Update task status
   */
  private async updateTaskStatus(taskId: string, testStatus: 'Passed' | 'Not pass'): Promise<void> {
    if (!this.clickupConfig.apiToken) {
      return;
    }

    try {
      // Map test status to ClickUp status
      const clickupStatus = testStatus === 'Passed' ? 'complete' : 'in progress';

      await this.makeClickUpRequest('PUT', `/task/${taskId}`, {
        data: {
          status: clickupStatus
        }
      });

    } catch (error) {
      this.logger.error('Error updating ClickUp task status:', error);
    }
  }

  /**
   * Make ClickUp API request with error handling
   */
  private async makeClickUpRequest(method: string, endpoint: string, config: any = {}): Promise<any> {
    const url = `${this.clickupConfig.baseUrl}${endpoint}`;
    
    const requestConfig = {
      method: method.toLowerCase(),
      url,
      headers: {
        'Authorization': this.clickupConfig.apiToken,
        'Content-Type': 'application/json'
      },
      timeout: 30000, // 30 seconds timeout
      ...config
    };

    const response = await axios(requestConfig);
    return response;
  }

  /**
   * Generate test report summary
   */
  public async generateTestSummary(testResults: any[]): Promise<void> {
    try {
      const summary = {
        total: testResults.length,
        passed: testResults.filter(t => t.status === 'passed').length,
        failed: testResults.filter(t => t.status === 'failed').length,
        skipped: testResults.filter(t => t.status === 'skipped').length,
        timestamp: new Date().toISOString(),
        duration: testResults.reduce((sum, t) => sum + (t.duration || 0), 0)
      };

      // Save summary to file
      const summaryFile = path.join(this.screenshotDir, '../reports', 'test-summary.json');
      fs.writeFileSync(summaryFile, JSON.stringify(summary, null, 2));

      // Report summary to ClickUp
      const summaryComment = `**Test Execution Summary**\n\n` +
        `📊 **Total Tests:** ${summary.total}\n` +
        `✅ **Passed:** ${summary.passed}\n` +
        `❌ **Failed:** ${summary.failed}\n` +
        `⏭️ **Skipped:** ${summary.skipped}\n` +
        `⏱️ **Total Duration:** ${summary.duration}ms\n` +
        `📅 **Executed:** ${summary.timestamp}\n\n` +
        `---\n*Automated Test Summary Report* 🤖`;

      // Find or create summary task
      const taskId = await this.findOrCreateTestTask('Test Summary');
      if (taskId) {
        await this.addCommentToTask(taskId, summaryComment);
      }

      this.logger.info('Test summary generated and reported to ClickUp');

    } catch (error) {
      this.logger.error('Error generating test summary:', error);
    }
  }

  /**
   * Save screenshot locally with timestamp
   */
  public async saveScreenshot(screenshot: Buffer, testName: string, stepName?: string): Promise<string> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = stepName 
      ? `${testName}_${stepName}_${timestamp}.png`
      : `${testName}_${timestamp}.png`;
    
    const filePath = path.join(this.screenshotDir, fileName);
    fs.writeFileSync(filePath, screenshot);
    
    this.logger.logScreenshot(filePath, stepName);
    return filePath;
  }
}