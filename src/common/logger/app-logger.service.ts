import { Injectable, LoggerService, LogLevel } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface LogContext {
  userId?: string;
  correlationId?: string;
  endpoint?: string;
  method?: string;
  ip?: string;
  userAgent?: string;
  [key: string]: any;
}

@Injectable()
export class AppLoggerService implements LoggerService {
  private context: string;
  private readonly isDevelopment: boolean;
  private readonly logLevel: string;

  constructor(private readonly configService: ConfigService) {
    this.context = 'AppLogger';
    this.isDevelopment = this.configService.get('NODE_ENV') === 'development';
    this.logLevel = this.configService.get('LOG_LEVEL') || 'info';
  }

  setContext(context: string) {
    this.context = context;
  }

  log(message: string, context?: LogContext) {
    this.writeLog('log', message, context);
  }

  error(message: string, trace?: string, context?: LogContext) {
    this.writeLog('error', message, context, trace);
  }

  warn(message: string, context?: LogContext) {
    this.writeLog('warn', message, context);
  }

  debug(message: string, context?: LogContext) {
    this.writeLog('debug', message, context);
  }

  verbose(message: string, context?: LogContext) {
    this.writeLog('verbose', message, context);
  }

  auth(message: string, context?: LogContext) {
    this.writeLog('log', `[AUTH] ${message}`, { ...context, type: 'auth' });
  }

  http(message: string, context?: LogContext) {
    this.writeLog('log', `[HTTP] ${message}`, { ...context, type: 'http' });
  }

  database(message: string, context?: LogContext) {
    this.writeLog('log', `[DB] ${message}`, { ...context, type: 'database' });
  }

  business(message: string, context?: LogContext) {
    this.writeLog('log', `[BUSINESS] ${message}`, { ...context, type: 'business' });
  }

  private shouldLog(level: LogLevel): boolean {
    const levels = ['verbose', 'debug', 'log', 'warn', 'error'];
    const currentLevelIndex = levels.indexOf(this.logLevel);
    const messageLevelIndex = levels.indexOf(level);
    return messageLevelIndex >= currentLevelIndex;
  }

  private writeLog(level: LogLevel, message: string, context?: LogContext, trace?: string) {
    if (!this.shouldLog(level)) {
      return;
    }

    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level: level.toUpperCase(),
      context: this.context,
      message,
      ...context,
      ...(trace && { trace }),
      environment: this.configService.get('NODE_ENV'),
      service: 'conexa-movies-api',
    };

    if (this.isDevelopment) {
      const contextStr = context ? ` ${JSON.stringify(context)}` : '';
      const traceStr = trace ? `\n${trace}` : '';
      const logMessage = `[${timestamp}] [${level.toUpperCase()}] [${this.context}] ${message}${contextStr}${traceStr}\n`;
      
      if (level === 'error') {
        process.stderr.write(logMessage);
      } else {
        process.stdout.write(logMessage);
      }
    } else {
      process.stdout.write(JSON.stringify(logEntry) + '\n');
    }
  }
}

export function createLogger(context: string, configService: ConfigService): AppLoggerService {
  const logger = new AppLoggerService(configService);
  logger.setContext(context);
  return logger;
}
