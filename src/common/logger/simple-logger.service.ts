import { Injectable, LoggerService, ConsoleLogger } from '@nestjs/common';

export interface LogContext {
  correlationId?: string;
  userId?: string;
  ip?: string;
  userAgent?: string;
  method?: string;
  url?: string;
  statusCode?: number;
  responseTime?: number;
  context?: string;
  [key: string]: any;
}

@Injectable()
export class SimpleLoggerService extends ConsoleLogger implements LoggerService {
  constructor() {
    super('App');
  }

  setContext(context: string) {
    this.context = context;
  }

  info(message: string, context?: LogContext) {
    this.log(this.formatMessage(message, context));
  }

  auth(message: string, context?: LogContext) {
    this.log(this.formatMessage(`[AUTH] ${message}`, context));
  }

  cache(message: string, context?: LogContext) {
    this.debug(this.formatMessage(`[CACHE] ${message}`, context));
  }

  database(message: string, context?: LogContext) {
    this.log(this.formatMessage(`[DB] ${message}`, context));
  }

  sync(message: string, context?: LogContext) {
    this.log(this.formatMessage(`[SYNC] ${message}`, context));
  }

  performance(message: string, context?: LogContext) {
    this.verbose(this.formatMessage(`[PERF] ${message}`, context));
  }

  access(message: string, context?: LogContext) {
    if (process.env.NODE_ENV === 'production') {
      if (context?.statusCode && context.statusCode >= 400) {
        this.error(this.formatMessage(`[HTTP] ${message}`, context));
      }
    } else {
      this.log(this.formatMessage(`[HTTP] ${message}`, context));
    }
  }

  protected formatMessage(message: string, context?: LogContext): string {
    if (!context) return message;
    
    const { correlationId, userId, responseTime, statusCode } = context;
    let formatted = message;
    
    if (correlationId) {
      formatted = `[${correlationId.substring(0, 8)}] ${formatted}`;
    }
    
    if (userId) {
      formatted = `[User:${userId.substring(0, 8)}] ${formatted}`;
    }
    
    if (responseTime) {
      formatted = `${formatted} (${responseTime}ms)`;
    }
    
    return formatted;
  }
}
