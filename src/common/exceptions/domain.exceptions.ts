import { HttpException, HttpStatus } from '@nestjs/common';

export abstract class DomainException extends HttpException {
  constructor(
    message: string,
    status: HttpStatus = HttpStatus.BAD_REQUEST,
    errorCode?: string
  ) {
    super(
      {
        message,
        errorCode,
        timestamp: new Date().toISOString(),
        type: 'DomainException'
      },
      status
    );
  }
}

export class MovieNotFoundException extends DomainException {
  constructor(movieId: string) {
    super(`Movie with ID ${movieId} not found`, HttpStatus.NOT_FOUND, 'MOVIE_NOT_FOUND');
  }
}

export class UserNotFoundException extends DomainException {
  constructor(userId: string) {
    super(`User with ID ${userId} not found`, HttpStatus.NOT_FOUND, 'USER_NOT_FOUND');
  }
}

export class EmailAlreadyExistsException extends DomainException {
  constructor(email: string) {
    super(`Email ${email} is already registered`, HttpStatus.CONFLICT, 'EMAIL_ALREADY_EXISTS');
  }
}

export class InvalidCredentialsException extends DomainException {
  constructor() {
    super('Invalid email or password', HttpStatus.UNAUTHORIZED, 'INVALID_CREDENTIALS');
  }
}

export class InsufficientPermissionsException extends DomainException {
  constructor(requiredRole: string, userRole: string) {
    super(
      `Insufficient permissions. Required: ${requiredRole}, User has: ${userRole}`,
      HttpStatus.FORBIDDEN,
      'INSUFFICIENT_PERMISSIONS'
    );
  }
}

export class InvalidOperationException extends DomainException {
  constructor(operation: string, reason: string) {
    super(`Invalid operation '${operation}': ${reason}`, HttpStatus.BAD_REQUEST, 'INVALID_OPERATION');
  }
}

export class InvalidInputException extends DomainException {
  constructor(field: string, value: any, reason: string) {
    super(`Invalid input for field '${field}': ${reason}`, HttpStatus.BAD_REQUEST, 'INVALID_INPUT');
  }
}

export class BusinessLimitExceededException extends DomainException {
  constructor(limit: string, current: number, max: number) {
    super(
      `Business limit exceeded for ${limit}. Current: ${current}, Max: ${max}`,
      HttpStatus.BAD_REQUEST,
      'BUSINESS_LIMIT_EXCEEDED'
    );
  }
}
