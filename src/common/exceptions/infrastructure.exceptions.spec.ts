import { HttpStatus } from '@nestjs/common';
import {
  InfrastructureException,
  DatabaseConnectionException,
  DatabaseOperationException,
  RedisConnectionException,
  CacheOperationException,
  SwapiConnectionException,
  ExternalServiceException,
  JwtValidationException,
  PasswordHashingException,
  ConfigurationException,
} from './infrastructure.exceptions';

describe('Infrastructure Exceptions', () => {
  describe('InfrastructureException', () => {
    it('should create infrastructure exception with default status', () => {
      // Act
      const exception = new DatabaseConnectionException();

      // Assert
      expect(exception.message).toContain('Failed to connect to database');
      expect(exception.getStatus()).toBe(HttpStatus.SERVICE_UNAVAILABLE);
    });

    it('should create infrastructure exception with custom status', () => {
      // Act
      const exception = new ExternalServiceException('TestService', 'testOp');

      // Assert
      expect(exception.message).toContain('External service');
      expect(exception.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
    });
  });

  describe('DatabaseConnectionException', () => {
    it('should create database connection exception', () => {
      // Act
      const exception = new DatabaseConnectionException();

      // Assert
      expect(exception.message).toBe('Failed to connect to database');
      expect(exception.getStatus()).toBe(HttpStatus.SERVICE_UNAVAILABLE);
    });

    it('should create database connection exception with error', () => {
      // Arrange
      const error = new Error('Connection timeout');

      // Act
      const exception = new DatabaseConnectionException(error);

      // Assert
      expect(exception.message).toBe('Failed to connect to database');
    });
  });

  describe('DatabaseOperationException', () => {
    it('should create database operation exception', () => {
      // Arrange
      const operation = 'create';

      // Act
      const exception = new DatabaseOperationException(operation);

      // Assert
      expect(exception.message).toBe('Database operation \'create\' failed');
      expect(exception.getStatus()).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
    });

    it('should create database operation exception with error', () => {
      // Arrange
      const operation = 'update';
      const error = new Error('Constraint violation');

      // Act
      const exception = new DatabaseOperationException(operation, error);

      // Assert
      expect(exception.message).toBe('Database operation \'update\' failed');
    });
  });

  describe('RedisConnectionException', () => {
    it('should create Redis connection exception', () => {
      // Act
      const exception = new RedisConnectionException();

      // Assert
      expect(exception.message).toBe('Failed to connect to Redis cache');
      expect(exception.getStatus()).toBe(HttpStatus.SERVICE_UNAVAILABLE);
    });

    it('should create Redis connection exception with error', () => {
      // Arrange
      const error = new Error('Redis server unavailable');

      // Act
      const exception = new RedisConnectionException(error);

      // Assert
      expect(exception.message).toBe('Failed to connect to Redis cache');
    });
  });

  describe('CacheOperationException', () => {
    it('should create cache operation exception', () => {
      // Arrange
      const operation = 'get';

      // Act
      const exception = new CacheOperationException(operation);

      // Assert
      expect(exception.message).toBe('Cache operation \'get\' failed');
      expect(exception.getStatus()).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
    });

    it('should create cache operation exception with error', () => {
      // Arrange
      const operation = 'set';
      const error = new Error('Memory limit exceeded');

      // Act
      const exception = new CacheOperationException(operation, error);

      // Assert
      expect(exception.message).toBe('Cache operation \'set\' failed');
    });
  });

  describe('SwapiConnectionException', () => {
    it('should create SWAPI connection exception', () => {
      // Act
      const exception = new SwapiConnectionException();

      // Assert
      expect(exception.message).toBe('Failed to connect to SWAPI external service');
      expect(exception.getStatus()).toBe(HttpStatus.SERVICE_UNAVAILABLE);
    });

    it('should create SWAPI connection exception with error', () => {
      // Arrange
      const error = new Error('API rate limit exceeded');

      // Act
      const exception = new SwapiConnectionException(error);

      // Assert
      expect(exception.message).toBe('Failed to connect to SWAPI external service');
    });
  });

  describe('ExternalServiceException', () => {
    it('should create external service exception', () => {
      // Arrange
      const serviceName = 'SWAPI';
      const operation = 'fetch';

      // Act
      const exception = new ExternalServiceException(serviceName, operation);

      // Assert
      expect(exception.message).toBe('External service \'SWAPI\' operation \'fetch\' failed');
      expect(exception.getStatus()).toBe(HttpStatus.BAD_GATEWAY);
    });

    it('should create external service exception with error', () => {
      // Arrange
      const serviceName = 'PaymentAPI';
      const operation = 'process';
      const error = new Error('Service unavailable');

      // Act
      const exception = new ExternalServiceException(serviceName, operation, error);

      // Assert
      expect(exception.message).toBe('External service \'PaymentAPI\' operation \'process\' failed');
    });
  });

  describe('JwtValidationException', () => {
    it('should create JWT validation exception with default message', () => {
      // Act
      const exception = new JwtValidationException();

      // Assert
      expect(exception.message).toBe('JWT token validation failed');
      expect(exception.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
    });

    it('should create JWT validation exception with custom message', () => {
      // Arrange
      const customMessage = 'Token expired';

      // Act
      const exception = new JwtValidationException(new Error(customMessage));

      // Assert
      expect(exception.message).toBe('JWT token validation failed');
    });
  });

  describe('PasswordHashingException', () => {
    it('should create password hashing exception', () => {
      // Act
      const exception = new PasswordHashingException();

      // Assert
      expect(exception.message).toBe('Password hashing failed');
      expect(exception.getStatus()).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
    });

    it('should create password hashing exception with error', () => {
      // Arrange
      const error = new Error('Salt generation failed');

      // Act
      const exception = new PasswordHashingException(error);

      // Assert
      expect(exception.message).toBe('Password hashing failed');
    });
  });

  describe('ConfigurationException', () => {
    it('should create configuration exception with default message', () => {
      // Act
      const exception = new ConfigurationException('DATABASE_URL');

      // Assert
      expect(exception.message).toContain('Configuration error');
      expect(exception.getStatus()).toBe(HttpStatus.INTERNAL_SERVER_ERROR);
    });

    it('should create configuration exception with custom message', () => {
      // Arrange
      const customMessage = 'Missing environment variable';

      // Act
      const exception = new ConfigurationException('CUSTOM_KEY', new Error('Missing env var'));

      // Assert
      expect(exception.message).toContain('Configuration error');
    });
  });
});
