import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse();
    const req = ctx.getRequest();

    const isHttp = exception instanceof HttpException;
    const status = isHttp ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const message = isHttp ? exception.getResponse() : 'Internal server error';

    this.logger.error(
      `HTTP ${status} - ${req.method} ${req.url} - ${JSON.stringify(message)}`
    );

    res.status(status).json({
      success: false,
      error: isHttp ? message : 'Internal server error',
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: req.url,
    });
  }
}