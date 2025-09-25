import { HttpException, HttpStatus } from '@nestjs/common';

export abstract class InfrastructureException extends HttpException {
  constructor(
    message: string,
    status: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR,
    errorCode?: string,
    originalError?: Error
  ) {
    super(
      {
        message,
        errorCode,
        timestamp: new Date().toISOString(),
        type: 'InfrastructureException',
        originalError: originalError?.message
      },
      status
    );
  }
}

export class DatabaseConnectionException extends InfrastructureException {
  constructor(originalError?: Error) {
    super(
      'Failed to connect to database',
      HttpStatus.SERVICE_UNAVAILABLE,
      'DATABASE_CONNECTION_ERROR',
      originalError
    );
  }
}

export class DatabaseOperationException extends InfrastructureException {
  constructor(operation: string, originalError?: Error) {
    super(
      `Database operation '${operation}' failed`,
      HttpStatus.INTERNAL_SERVER_ERROR,
      'DATABASE_OPERATION_ERROR',
      originalError
    );
  }
}

export class RedisConnectionException extends InfrastructureException {
  constructor(originalError?: Error) {
    super(
      'Failed to connect to Redis cache',
      HttpStatus.SERVICE_UNAVAILABLE,
      'REDIS_CONNECTION_ERROR',
      originalError
    );
  }
}

export class CacheOperationException extends InfrastructureException {
  constructor(operation: string, originalError?: Error) {
    super(
      `Cache operation '${operation}' failed`,
      HttpStatus.INTERNAL_SERVER_ERROR,
      'CACHE_OPERATION_ERROR',
      originalError
    );
  }
}

export class SwapiConnectionException extends InfrastructureException {
  constructor(originalError?: Error) {
    super(
      'Failed to connect to SWAPI external service',
      HttpStatus.SERVICE_UNAVAILABLE,
      'SWAPI_CONNECTION_ERROR',
      originalError
    );
  }
}

export class ExternalServiceException extends InfrastructureException {
  constructor(service: string, operation: string, originalError?: Error) {
    super(
      `External service '${service}' operation '${operation}' failed`,
      HttpStatus.BAD_GATEWAY,
      'EXTERNAL_SERVICE_ERROR',
      originalError
    );
  }
}

export class JwtValidationException extends InfrastructureException {
  constructor(originalError?: Error) {
    super(
      'JWT token validation failed',
      HttpStatus.UNAUTHORIZED,
      'JWT_VALIDATION_ERROR',
      originalError
    );
  }
}

export class PasswordHashingException extends InfrastructureException {
  constructor(originalError?: Error) {
    super(
      'Password hashing failed',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'PASSWORD_HASHING_ERROR',
      originalError
    );
  }
}

export class PasswordComparisonException extends InfrastructureException {
  constructor(originalError?: Error) {
    super(
      'Password comparison failed',
      HttpStatus.INTERNAL_SERVER_ERROR,
      'PASSWORD_COMPARISON_ERROR',
      originalError
    );
  }
}

export class ConfigurationException extends InfrastructureException {
  constructor(configKey: string, originalError?: Error) {
    super(
      `Configuration error for key '${configKey}'`,
      HttpStatus.INTERNAL_SERVER_ERROR,
      'CONFIGURATION_ERROR',
      originalError
    );
  }
}
