import winston from 'winston';
import * as path from 'path';
import * as fs from 'fs';

/**
 * Logger utility for test automation
 * Provides structured logging with different levels and file output
 */
export class Logger {
  private static instance: Logger;
  private logger: winston.Logger;

  private constructor() {
    // Ensure logs directory exists
    const logsDir = path.resolve(__dirname, '../reports/logs');
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
    }

    // Configure winston logger
    this.logger = winston.createLogger({
      level: process.env.LOG_LEVEL || 'info',
      format: winston.format.combine(
        winston.format.timestamp({
          format: 'YYYY-MM-DD HH:mm:ss'
        }),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
      defaultMeta: { service: 'playwright-tests' },
      transports: [
        // Write all logs to file
        new winston.transports.File({
          filename: path.join(logsDir, 'error.log'),
          level: 'error',
          maxsize: 5242880, // 5MB
          maxFiles: 5
        }),
        new winston.transports.File({
          filename: path.join(logsDir, 'combined.log'),
          maxsize: 5242880, // 5MB
          maxFiles: 5
        })
      ]
    });

    // Add console transport for development
    if (process.env.NODE_ENV !== 'production') {
      this.logger.add(new winston.transports.Console({
        format: winston.format.combine(
          winston.format.colorize(),
          winston.format.simple()
        )
      }));
    }
  }

  public static getInstance(): Logger {
    if (!Logger.instance) {
      Logger.instance = new Logger();
    }
    return Logger.instance;
  }

  public info(message: string, meta?: any): void {
    this.logger.info(message, meta);
  }

  public error(message: string, error?: Error | any): void {
    this.logger.error(message, error);
  }

  public warn(message: string, meta?: any): void {
    this.logger.warn(message, meta);
  }

  public debug(message: string, meta?: any): void {
    this.logger.debug(message, meta);
  }

  public verbose(message: string, meta?: any): void {
    this.logger.verbose(message, meta);
  }

  public logTestStart(testName: string, testInfo?: any): void {
    this.info(`🚀 Starting test: ${testName}`, {
      test: testName,
      timestamp: new Date().toISOString(),
      ...testInfo
    });
  }

  public logTestEnd(testName: string, status: 'passed' | 'failed' | 'skipped', duration?: number): void {
    const emoji = status === 'passed' ? '✅' : status === 'failed' ? '❌' : '⏭️';
    this.info(`${emoji} Test completed: ${testName} - ${status.toUpperCase()}`, {
      test: testName,
      status,
      duration,
      timestamp: new Date().toISOString()
    });
  }

  public logStep(stepName: string, stepInfo?: any): void {
    this.info(`📋 Step: ${stepName}`, {
      step: stepName,
      ...stepInfo
    });
  }

  public logScreenshot(screenshotPath: string, context?: string): void {
    this.info(`📸 Screenshot taken: ${screenshotPath}`, {
      screenshot: screenshotPath,
      context,
      timestamp: new Date().toISOString()
    });
  }

  public logClickUpReport(taskId: string, reportData: any): void {
    this.info(`📊 ClickUp report sent for task: ${taskId}`, {
      clickup: {
        taskId,
        ...reportData
      }
    });
  }

  public logPerformance(action: string, duration: number, threshold?: number): void {
    const status = threshold && duration > threshold ? 'WARNING' : 'OK';
    const emoji = status === 'WARNING' ? '⚠️' : '⚡';
    
    this.info(`${emoji} Performance: ${action} took ${duration}ms - ${status}`, {
      performance: {
        action,
        duration,
        threshold,
        status
      }
    });
  }

  public logApiCall(method: string, url: string, statusCode: number, duration: number): void {
    const emoji = statusCode >= 200 && statusCode < 300 ? '✅' : '❌';
    this.info(`${emoji} API Call: ${method} ${url} - ${statusCode} (${duration}ms)`, {
      api: {
        method,
        url,
        statusCode,
        duration
      }
    });
  }

  public logError(error: Error, context?: string): void {
    this.error(`💥 Error occurred${context ? ` in ${context}` : ''}: ${error.message}`, {
      error: {
        message: error.message,
        stack: error.stack,
        context
      }
    });
  }

  public logTestData(action: string, data: any): void {
    this.debug(`🔧 Test Data ${action}`, {
      testData: {
        action,
        data
      }
    });
  }

  public logPageAction(action: string, element: string, page?: string): void {
    this.info(`🎯 Page Action: ${action} on ${element}${page ? ` (${page})` : ''}`, {
      pageAction: {
        action,
        element,
        page
      }
    });
  }
}