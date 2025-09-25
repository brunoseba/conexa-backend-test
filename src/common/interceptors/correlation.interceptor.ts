import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { Request } from 'express';

export const CORRELATION_ID_HEADER = 'x-correlation-id';
export const CORRELATION_ID_KEY = 'correlationId';

@Injectable()
export class CorrelationInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    
    let correlationId = request.headers[CORRELATION_ID_HEADER] as string;
    if (!correlationId) {
      correlationId = uuidv4();
    }
    
    request[CORRELATION_ID_KEY] = correlationId;
    const response = context.switchToHttp().getResponse();
    response.setHeader(CORRELATION_ID_HEADER, correlationId);
    
    return next.handle();
  }
}
