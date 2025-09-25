import { LoggerService, LogLevel } from '@nestjs/common';

export class SelectiveLoggerService implements LoggerService {
  private readonly allowedContexts = ['SyncService'];

  log(message: any, context?: string) {
    if (this.isAllowedContext(context)) {
      console.log(`[Nest] ${new Date().toISOString()} LOG [${context}] ${message}`);
    }
  }

  error(message: any, trace?: string, context?: string) {
    if (this.isAllowedContext(context)) {
      console.error(`[Nest] ${new Date().toISOString()} ERROR [${context}] ${message}`);
      if (trace) {
        console.error(trace);
      }
    }
  }

  warn(message: any, context?: string) {
    if (this.isAllowedContext(context)) {
      console.warn(`[Nest] ${new Date().toISOString()} WARN [${context}] ${message}`);
    }
  }

  debug(message: any, context?: string) {
    if (this.isAllowedContext(context)) {
      console.debug(`[Nest] ${new Date().toISOString()} DEBUG [${context}] ${message}`);
    }
  }

  verbose(message: any, context?: string) {
    if (this.isAllowedContext(context)) {
      console.log(`[Nest] ${new Date().toISOString()} VERBOSE [${context}] ${message}`);
    }
  }

  private isAllowedContext(context?: string): boolean {
    return !context || this.allowedContexts.includes(context);
  }
}
