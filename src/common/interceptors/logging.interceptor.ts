import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Request, Response } from 'express';
import { AppLoggerService } from '../logger/app-logger.service';
import { CORRELATION_ID_KEY } from './correlation.interceptor';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly logger: AppLoggerService) {
    this.logger.setContext('HTTP');
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const startTime = Date.now();
    
    const { method, url, ip, headers } = request;
    const userAgent = headers['user-agent'] || '';
    const correlationId = request[CORRELATION_ID_KEY];
    const userId = request['user']?.userId || undefined;
    
    this.logger.http(`${method} ${url}`, {
      correlationId,
      userId,
      ip,
      userAgent,
      method,
      url,
      context: 'HTTP_REQUEST'
    });

    return next.handle().pipe(
      tap(() => {
        const responseTime = Date.now() - startTime;
        const statusCode = response.statusCode;
        
        this.logger.http(`${method} ${url} - ${statusCode}`, {
          correlationId,
          userId,
          ip,
          userAgent,
          method,
          url,
          statusCode,
          responseTime,
          context: 'HTTP_RESPONSE'
        });
      }),
      catchError((error) => {
        const responseTime = Date.now() - startTime;
        const statusCode = error.status || 500;
        
        this.logger.error(`${method} ${url} - ${statusCode}: ${error.message}`, error.stack, {
          correlationId,
          userId,
          ip,
          userAgent,
          method,
          url,
          statusCode,
          responseTime,
          errorName: error.name,
          context: 'HTTP_ERROR'
        });
        
        throw error;
      })
    );
  }
}
