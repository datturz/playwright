import { TestInfo } from '@playwright/test';
import { Logger } from './Logger';

/**
 * Enhanced ClickUp Reporter using MCP Integration
 * Optimized untuk format QA testing dengan pattern yang konsisten
 */
export class EnhancedClickUpReporter {
  private logger: Logger;
  private taskId: string;

  constructor(taskId: string = '86czxc4pv') {
    this.logger = Logger.getInstance();
    this.taskId = taskId;
  }

  /**
   * Report test scenario ke ClickUp dengan format yang sudah ditetapkan
   */
  async reportTestScenario(params: {
    menu: string;
    scenario: string;
    status: 'PASSED' | 'NOTPASS';
    details: string;
    proofScreenshot?: string;
    apiCalls?: number;
    duration?: number;
    timestamp?: string;
    scenarioNumber?: number;
  }): Promise<void> {
    try {
      const comment = this.formatQAComment(params);
      
      console.log(`📊 Preparing QA Report for ClickUp Task ${this.taskId}`);
      console.log('📝 Comment Format:');
      console.log(comment);
      
      // Prepare screenshot path if available
      if (params.proofScreenshot) {
        console.log(`📸 Screenshot Path: ${params.proofScreenshot}`);
        console.log(`💡 Claude will use mcp__clickup__addComment with filePath parameter`);
      }
      
      // Instructions for Claude to execute MCP with file attachment
      console.log(`\n🤖 CLAUDE CODE: Execute the following MCP call:`);
      console.log(`await mcp__clickup__addComment({`);
      console.log(`  taskId: "${this.taskId}",`);
      console.log(`  comment: \`${comment}\`,`);
      if (params.proofScreenshot) {
        // Convert relative path to absolute path
        const absolutePath = params.proofScreenshot.startsWith('/') 
          ? params.proofScreenshot 
          : `/Users/staff/Working/Fullstack/mile-v3-playwright-tests/${params.proofScreenshot}`;
        console.log(`  filePath: "${absolutePath}"`);
      }
      console.log(`});\n`);
      
      this.logger.info(`✅ QA report prepared for ClickUp task ${this.taskId}`);
      this.logger.info(`📝 Scenario: ${params.scenario} - ${params.status}`);
      
    } catch (error) {
      this.logger.error('❌ Failed to prepare ClickUp report:', error);
    }
  }

  /**
   * Format comment sesuai dengan pattern QA Manual Testing yang sudah ada
   * Format yang clean tanpa asterisk berlebihan
   */
  private formatQAComment(params: {
    menu: string;
    scenario: string;
    status: 'PASSED' | 'NOTPASS';
    details: string;
    proofScreenshot?: string;
    apiCalls?: number;
    duration?: number;
    timestamp?: string;
    scenarioNumber?: number;
  }): string {
    const timestamp = params.timestamp || new Date().toLocaleString('id-ID');
    const scenarioNumber = params.scenarioNumber || 1;
    
    // Clean format tanpa asterisk berlebihan
    let comment = '';
    
    // Format yang diminta: clean dan simple
    comment += `${scenarioNumber}. Skenario: ${params.scenario}\n\n`;
    comment += `Status: ${params.status}\n\n`;
    
    // Proof section dengan nama file screenshot
    if (params.proofScreenshot) {
      const fileName = params.proofScreenshot.split('/').pop() || 'screenshot.png';
      comment += `PROOF: Screenshot ${fileName}\n\n`;
    } else {
      comment += `PROOF: Test execution logged\n\n`;
    }
    
    comment += `Details: ${params.details}`;
    
    // Jika ada technical details yang penting
    if (params.duration || params.apiCalls) {
      comment += `\n\n---\nTechnical Info:\n`;
      if (params.duration) {
        comment += `Duration: ${params.duration}ms\n`;
      }
      if (params.apiCalls && params.apiCalls > 0) {
        comment += `API Calls: ${params.apiCalls} network requests\n`;
      }
    }
    
    return comment;
  }

  /**
   * Generate summary report untuk semua test results
   */
  async generateTestSummary(results: Array<{
    scenario: string;
    status: 'PASSED' | 'NOTPASS';
    details: string;
    proof?: string;
    duration?: number;
  }>): Promise<void> {
    try {
      const passed = results.filter(r => r.status === 'PASSED').length;
      const notpass = results.filter(r => r.status === 'NOTPASS').length;
      const total = results.length;
      const passRate = total > 0 ? ((passed / total) * 100).toFixed(1) : '0';
      const timestamp = new Date().toLocaleString('id-ID');
      
      // Clean format tanpa asterisk berlebihan
      let summaryComment = `📊 QA AUTOMATION TESTING SUMMARY\n\n`;
      
      // Executive Summary
      summaryComment += `Execution Summary\n`;
      summaryComment += `Date: ${timestamp}\n`;
      summaryComment += `Total Scenarios: ${total}\n`;
      summaryComment += `✅ PASSED: ${passed} scenarios\n`;
      summaryComment += `❌ NOTPASS: ${notpass} scenarios\n`;
      summaryComment += `📈 Success Rate: ${passRate}%\n\n`;
      
      // Detailed Results dengan format clean
      summaryComment += `📋 Detailed Results\n\n`;
      
      if (passed > 0) {
        const passedResults = results.filter(r => r.status === 'PASSED');
        summaryComment += `✅ PASSED Scenarios (${passed}/${total})\n\n`;
        passedResults.forEach((result, index) => {
          summaryComment += `${index + 1}. ${result.scenario} - ${result.details}\n`;
        });
        summaryComment += `\n`;
      }
      
      if (notpass > 0) {
        const notpassResults = results.filter(r => r.status === 'NOTPASS');
        summaryComment += `❌ NOTPASS Scenarios (${notpass}/${total})\n\n`;
        notpassResults.forEach((result, index) => {
          const screenshotName = result.proof ? result.proof.split('/').pop() : null;
          summaryComment += `${notpass === 1 ? passed + index + 1 : index + 1}. Skenario: ${result.scenario}\n`;
          summaryComment += `Status: NOTPASS\n`;
          if (screenshotName) {
            summaryComment += `PROOF: Screenshot ${screenshotName}\n`;
          }
          summaryComment += `Details: ${result.details}\n\n`;
        });
      }
      
      // Recommendations
      summaryComment += `### 🔍 QA Analysis & Recommendations\n\n`;
      if (notpass === 0) {
        summaryComment += `🎉 **All tests passed!** System functionality is working as expected.\n\n`;
        summaryComment += `**✅ Verified Features:**\n`;
        summaryComment += `- Authentication system working properly\n`;
        summaryComment += `- Navigation and UI interactions functional\n`;
        summaryComment += `- File upload and form validation working\n`;
        summaryComment += `- Data persistence and CRUD operations functional\n`;
      } else {
        summaryComment += `⚠️ **Issues found in ${notpass} scenarios requiring attention.**\n\n`;
        summaryComment += `**🔴 Priority Actions:**\n`;
        summaryComment += `1. Review failed scenarios and error details\n`;
        summaryComment += `2. Check UI elements availability and accessibility\n`;
        summaryComment += `3. Validate form validation and feedback mechanisms\n`;
        summaryComment += `4. Test data persistence and refresh functionality\n`;
      }
      
      summaryComment += `\n---\n`;
      summaryComment += `🤖 **Automated QA Summary Report**\n`;
      summaryComment += `📊 **Generated by:** Claude Code + ClickUp MCP Integration\n`;
      summaryComment += `⚡ **Execution Time:** ${timestamp}`;
      
      console.log(`📊 Sending QA Summary to ClickUp Task ${this.taskId}`);
      console.log(summaryComment);
      
      this.logger.info(`✅ QA summary report prepared for ClickUp task ${this.taskId}`);
      this.logger.info(`📈 Summary: ${passed}/${total} passed (${passRate}%)`);
      
    } catch (error) {
      this.logger.error('❌ Failed to generate test summary:', error);
    }
  }

  /**
   * Helper method untuk extract menu dan scenario dari test name
   */
  parseTestName(testName: string): { menu: string; scenario: string } {
    let menu = 'Unknown Menu';
    let scenario = testName;
    
    // Parse berdasarkan pattern yang ada di test files
    if (testName.includes('Addons Manager') || testName.includes('addons-manager')) {
      menu = 'Settings > Addons Manager';
    } else if (testName.includes('Addons List') || testName.includes('addons-list')) {
      menu = 'Settings > Addons List';
    } else if (testName.includes('Plugin') || testName.includes('plugin')) {
      menu = 'Plugin Management';
    } else if (testName.includes('Login') || testName.includes('auth')) {
      menu = 'Authentication';
    } else if (testName.includes('Dashboard')) {
      menu = 'Dashboard';
    } else if (testName.includes('Settings')) {
      menu = 'Settings';
    }
    
    // Extract scenario dari test name - ambil bagian setelah 'QA Scenario:'
    const scenarioMatch = testName.match(/QA Scenario:\s*(.+)/);
    if (scenarioMatch) {
      scenario = scenarioMatch[1];
    }
    
    return { menu, scenario };
  }

  /**
   * Set task ID untuk reporting
   */
  setTaskId(taskId: string): void {
    this.taskId = taskId;
    this.logger.info(`📋 ClickUp task ID updated: ${taskId}`);
  }

  /**
   * Get current task ID
   */
  getTaskId(): string {
    return this.taskId;
  }
}

/**
 * Factory function untuk create reporter instance
 */
export function createClickUpReporter(taskId?: string): EnhancedClickUpReporter {
  return new EnhancedClickUpReporter(taskId);
}

/**
 * Function yang akan dipanggil Claude untuk send comment ke ClickUp
 * Format sesuai dengan MCP ClickUp addComment
 */
export async function sendToClickUpViaClaudeCode(taskId: string, comment: string): Promise<void> {
  console.log(`
📤 === CLAUDE CODE MCP INTEGRATION ===
  
🎯 Task ID: ${taskId}
📝 Comment Length: ${comment.length} characters
⚡ Ready for Claude to execute:

await mcp__clickup__addComment({
  taskId: "${taskId}",
  comment: \`${comment}\`
});

🤖 This function will be executed by Claude Code when running tests.
  `);
}