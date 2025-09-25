import { HttpStatus } from '@nestjs/common';
import {
  DomainException,
  MovieNotFoundException,
  UserNotFoundException,
  EmailAlreadyExistsException,
  InvalidCredentialsException,
  InsufficientPermissionsException,
  InvalidOperationException,
  InvalidInputException,
  BusinessLimitExceededException,
} from './domain.exceptions';

describe('Domain Exceptions', () => {
  describe('DomainException', () => {
    it('should create domain exception with default status', () => {
      // Act
      const exception = new MovieNotFoundException('test-id');

      // Assert
      expect(exception.message).toContain('Movie with ID test-id not found');
      expect(exception.getStatus()).toBe(HttpStatus.NOT_FOUND);
    });

    it('should create domain exception with custom status', () => {
      // Act
      const exception = new UserNotFoundException('test-id');

      // Assert
      expect(exception.message).toContain('User with ID test-id not found');
      expect(exception.getStatus()).toBe(HttpStatus.NOT_FOUND);
    });
  });

  describe('MovieNotFoundException', () => {
    it('should create movie not found exception', () => {
      // Arrange
      const movieId = 'movie-123';

      // Act
      const exception = new MovieNotFoundException(movieId);

      // Assert
      expect(exception.message).toBe('Movie with ID movie-123 not found');
      expect(exception.getStatus()).toBe(HttpStatus.NOT_FOUND);
    });

    it('should handle different movie IDs', () => {
      // Arrange
      const movieId = 'different-id';

      // Act
      const exception = new MovieNotFoundException(movieId);

      // Assert
      expect(exception.message).toBe('Movie with ID different-id not found');
    });
  });

  describe('UserNotFoundException', () => {
    it('should create user not found exception', () => {
      // Arrange
      const userId = 'user-123';

      // Act
      const exception = new UserNotFoundException(userId);

      // Assert
      expect(exception.message).toBe('User with ID user-123 not found');
      expect(exception.getStatus()).toBe(HttpStatus.NOT_FOUND);
    });

    it('should handle different user IDs', () => {
      // Arrange
      const userId = 'different-user-id';

      // Act
      const exception = new UserNotFoundException(userId);

      // Assert
      expect(exception.message).toBe('User with ID different-user-id not found');
    });
  });

  describe('EmailAlreadyExistsException', () => {
    it('should create email already exists exception', () => {
      // Arrange
      const email = 'test@example.com';

      // Act
      const exception = new EmailAlreadyExistsException(email);

      // Assert
      expect(exception.message).toBe('Email test@example.com is already registered');
      expect(exception.getStatus()).toBe(HttpStatus.CONFLICT);
    });

    it('should handle different emails', () => {
      // Arrange
      const email = 'admin@example.com';

      // Act
      const exception = new EmailAlreadyExistsException(email);

      // Assert
      expect(exception.message).toBe('Email admin@example.com is already registered');
    });
  });

  describe('InvalidCredentialsException', () => {
    it('should create invalid credentials exception', () => {
      // Act
      const exception = new InvalidCredentialsException();

      // Assert
      expect(exception.message).toContain('Invalid email or password');
      expect(exception.getStatus()).toBe(HttpStatus.UNAUTHORIZED);
    });
  });

  describe('InsufficientPermissionsException', () => {
    it('should create insufficient permissions exception', () => {
      // Act
      const exception = new InsufficientPermissionsException('ADMIN', 'USER');

      // Assert
      expect(exception.message).toContain('Insufficient permissions');
      expect(exception.getStatus()).toBe(HttpStatus.FORBIDDEN);
    });
  });

  describe('InvalidOperationException', () => {
    it('should create invalid operation exception', () => {
      // Act
      const exception = new InvalidOperationException('delete', 'not allowed');

      // Assert
      expect(exception.message).toContain('Invalid operation');
      expect(exception.getStatus()).toBe(HttpStatus.BAD_REQUEST);
    });
  });

  describe('InvalidInputException', () => {
    it('should create invalid input exception', () => {
      // Act
      const exception = new InvalidInputException('email', 'invalid', 'must be valid email');

      // Assert
      expect(exception.message).toContain('Invalid input');
      expect(exception.getStatus()).toBe(HttpStatus.BAD_REQUEST);
    });
  });

  describe('BusinessLimitExceededException', () => {
    it('should create business limit exceeded exception', () => {
      // Act
      const exception = new BusinessLimitExceededException('requests', 10, 5);

      // Assert
      expect(exception.message).toContain('Business limit exceeded');
      expect(exception.getStatus()).toBe(HttpStatus.BAD_REQUEST);
    });
  });
});
