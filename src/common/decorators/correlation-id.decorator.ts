import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { CORRELATION_ID_KEY } from '../interceptors/correlation.interceptor';

export const CorrelationId = createParamDecorator(
  (data: unknown, ctx: ExecutionContext): string => {
    const request = ctx.switchToHttp().getRequest();
    return request[CORRELATION_ID_KEY];
  },
);
