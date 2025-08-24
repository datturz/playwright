/**
 * Enhanced ClickUp MCP Integration - Main Export Index
 * Consolidates P1, P2, P3 implementations with backward compatibility
 */

// Core enhanced integration (recommended)
export {
  EnhancedClickUpIntegration,
  enhancedIntegration,
  processQAResults,
  bulkCreateAutomationTasks,
  type EnhancedTestResult,
  type BulkTestScenario
} from './EnhancedClickUpIntegration';

// Enhanced MCP engine
export {
  EnhancedClickUpMCP,
  enhancedClickUp,
  type HealthCheckResult,
  type ConnectionMetrics,
  type CacheEntry,
  type WorkspaceCache,
  type BatchTaskCreate,
  type BatchOperationResult
} from './EnhancedClickUpMCP';

// Configuration and cache management
export {
  DEFAULT_CONFIG,
  PERFORMANCE_CONFIG,
  RELIABILITY_CONFIG,
  ENVIRONMENT_CONFIGS,
  CacheManager,
  INTEGRATION_EXAMPLES,
  type ClickUpMCPConfig
} from './ClickUpMCPConfig';

// Legacy compatibility (existing integration)
export {
  sendScenarioToClickUp,
  sendSummaryToClickUp,
  prepareTestData,
  ClaudeCodeMCPInstructions,
  type TestScenarioData,
  type TestSummaryData
} from './ClickUpMCPIntegration';

// Enhanced reporter (if exists)
export { EnhancedClickUpReporter } from './EnhancedClickUpReporter';

/**
 * Quick Start Guide for Claude Code
 */
export const CLAUDE_CODE_QUICK_START = {
  // Simple health check
  healthCheck: `
const { enhancedIntegration } = require('./utils');
const health = await enhancedIntegration.getConnectionHealth();
console.log(\`ClickUp: \${health.status} (\${health.latency}ms)\`);
  `,

  // Process test results with batch
  processTests: `
const { processQAResults } = require('./utils');
const scenarios = [/* your test scenarios */];
const result = await processQAResults(scenarios, 'taskId', { 
  enableBatch: true,
  includeHealth: true 
});
console.log(\`Processed: \${result.individual.successCount} scenarios\`);
  `,

  // Bulk operations
  bulkOperations: `
const { enhancedIntegration } = require('./utils');
const tasks = [
  { name: 'Test 1', listId: '901610035134' },
  { name: 'Test 2', listId: '901610035134' }
];
const result = await enhancedIntegration.bulkCreateTasks(tasks);
console.log(\`Created: \${result.successCount}/\${tasks.length} tasks\`);
  `,

  // Performance monitoring
  monitoring: `
const { enhancedIntegration } = require('./utils');
const report = await enhancedIntegration.generateHealthReport();
console.log(report);
const metrics = enhancedIntegration.getPerformanceMetrics();
console.log(\`Success rate: \${(metrics.successfulRequests/metrics.totalRequests*100).toFixed(1)}%\`);
  `
};

/**
 * Migration helpers for existing code
 */
export const MIGRATION_HELPERS = {
  // Convert legacy to enhanced
  upgradeToEnhanced: (legacyData: any) => {
    // Helper to upgrade legacy data structures
    return {
      ...legacyData,
      enhanced: true,
      timestamp: new Date().toISOString()
    };
  },

  // Batch converter
  convertToBatch: (individualOperations: any[]) => {
    return {
      operations: individualOperations,
      batchSize: Math.min(individualOperations.length, 10),
      enableRetry: true
    };
  }
};

/**
 * Feature flags for enhanced capabilities
 */
export const FEATURE_FLAGS = {
  HEALTH_MONITORING: true,    // P1: Health checks and metrics
  INTELLIGENT_CACHING: true,  // P2: Performance optimization
  BATCH_OPERATIONS: true,     // P3: Bulk processing
  AUTO_RETRY: true,           // Automatic retry with backoff
  PERFORMANCE_METRICS: true,  // Performance tracking
  CACHE_ANALYTICS: true       // Cache hit rate monitoring
};

/**
 * Default configuration recommendations
 */
export const RECOMMENDED_CONFIG = {
  development: {
    enableBatch: true,
    enableCache: true,
    healthCheckInterval: 30000,
    logLevel: 'debug'
  },
  testing: {
    enableBatch: false,  // For test consistency
    enableCache: false,  // Fresh data each test
    healthCheckInterval: 10000,
    logLevel: 'info'
  },
  production: {
    enableBatch: true,
    enableCache: true,
    healthCheckInterval: 300000, // 5 minutes
    logLevel: 'warn'
  }
};

// Default export for easy imports
export default {
  enhancedIntegration,
  enhancedClickUp,
  processQAResults,
  CLAUDE_CODE_QUICK_START,
  FEATURE_FLAGS,
  RECOMMENDED_CONFIG
};