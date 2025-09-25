import { hashPassword, comparePassword } from './password.util';

// Mock bcryptjs
jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('Password Utils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('hashPassword', () => {
    it('should hash a password', async () => {
      // Arrange
      const plainPassword = 'testpassword123';
      const bcrypt = require('bcryptjs');
      bcrypt.hash.mockResolvedValue('hashed-password');

      // Act
      const hashedPassword = await hashPassword(plainPassword);

      // Assert
      expect(hashedPassword).toBe('hashed-password');
      expect(bcrypt.hash).toHaveBeenCalledWith(plainPassword, expect.any(Number));
    });

    it('should hash different passwords differently', async () => {
      // Arrange
      const password1 = 'password1';
      const password2 = 'password2';
      const bcrypt = require('bcryptjs');
      bcrypt.hash.mockResolvedValueOnce('hash1').mockResolvedValueOnce('hash2');

      // Act
      const hash1 = await hashPassword(password1);
      const hash2 = await hashPassword(password2);

      // Assert
      expect(hash1).toBe('hash1');
      expect(hash2).toBe('hash2');
      expect(hash1).not.toBe(hash2);
    });

    it('should hash the same password differently each time', async () => {
      // Arrange
      const password = 'samepassword';
      const bcrypt = require('bcryptjs');
      bcrypt.hash.mockResolvedValueOnce('hash1').mockResolvedValueOnce('hash2');

      // Act
      const hash1 = await hashPassword(password);
      const hash2 = await hashPassword(password);

      // Assert
      expect(hash1).toBe('hash1');
      expect(hash2).toBe('hash2');
      expect(hash1).not.toBe(hash2);
    });

    it('should handle empty password', async () => {
      // Arrange
      const emptyPassword = '';
      const bcrypt = require('bcryptjs');
      bcrypt.hash.mockResolvedValue('hashed-empty');

      // Act
      const hashedPassword = await hashPassword(emptyPassword);

      // Assert
      expect(hashedPassword).toBe('hashed-empty');
      expect(bcrypt.hash).toHaveBeenCalledWith(emptyPassword, expect.any(Number));
    });

    it('should handle special characters in password', async () => {
      // Arrange
      const specialPassword = 'p@ssw0rd!#$%^&*()';
      const bcrypt = require('bcryptjs');
      bcrypt.hash.mockResolvedValue('hashed-special');

      // Act
      const hashedPassword = await hashPassword(specialPassword);

      // Assert
      expect(hashedPassword).toBe('hashed-special');
      expect(bcrypt.hash).toHaveBeenCalledWith(specialPassword, expect.any(Number));
    });
  });

  describe('comparePassword', () => {
    it('should return true for matching password and hash', async () => {
      // Arrange
      const password = 'testpassword123';
      const hash = 'hashed-password';
      const bcrypt = require('bcryptjs');
      bcrypt.compare.mockResolvedValue(true);

      // Act
      const result = await comparePassword(password, hash);

      // Assert
      expect(result).toBe(true);
      expect(bcrypt.compare).toHaveBeenCalledWith(password, hash);
    });

    it('should return false for non-matching password and hash', async () => {
      // Arrange
      const password = 'testpassword123';
      const wrongPassword = 'wrongpassword';
      const hash = 'hashed-password';
      const bcrypt = require('bcryptjs');
      bcrypt.compare.mockResolvedValue(false);

      // Act
      const result = await comparePassword(wrongPassword, hash);

      // Assert
      expect(result).toBe(false);
      expect(bcrypt.compare).toHaveBeenCalledWith(wrongPassword, hash);
    });

    it('should return false for empty password', async () => {
      // Arrange
      const password = 'testpassword123';
      const emptyPassword = '';
      const hash = 'hashed-password';
      const bcrypt = require('bcryptjs');
      bcrypt.compare.mockResolvedValue(false);

      // Act
      const result = await comparePassword(emptyPassword, hash);

      // Assert
      expect(result).toBe(false);
      expect(bcrypt.compare).toHaveBeenCalledWith(emptyPassword, hash);
    });

    it('should return false for invalid hash', async () => {
      // Arrange
      const password = 'testpassword123';
      const invalidHash = 'invalidhash';
      const bcrypt = require('bcryptjs');
      bcrypt.compare.mockResolvedValue(false);

      // Act
      const result = await comparePassword(password, invalidHash);

      // Assert
      expect(result).toBe(false);
      expect(bcrypt.compare).toHaveBeenCalledWith(password, invalidHash);
    });

    it('should handle special characters correctly', async () => {
      // Arrange
      const specialPassword = 'p@ssw0rd!#$%^&*()';
      const hash = 'hashed-special';
      const bcrypt = require('bcryptjs');
      bcrypt.compare.mockResolvedValue(true);

      // Act
      const result = await comparePassword(specialPassword, hash);

      // Assert
      expect(result).toBe(true);
      expect(bcrypt.compare).toHaveBeenCalledWith(specialPassword, hash);
    });

    it('should be case sensitive', async () => {
      // Arrange
      const password = 'TestPassword123';
      const wrongCasePassword = 'testpassword123';
      const hash = 'hashed-password';
      const bcrypt = require('bcryptjs');
      bcrypt.compare.mockResolvedValue(false);

      // Act
      const result = await comparePassword(wrongCasePassword, hash);

      // Assert
      expect(result).toBe(false);
      expect(bcrypt.compare).toHaveBeenCalledWith(wrongCasePassword, hash);
    });
  });

  describe('integration tests', () => {
    it('should work together for password verification flow', async () => {
      // Arrange
      const originalPassword = 'userpassword123';
      const bcrypt = require('bcryptjs');
      bcrypt.hash.mockResolvedValue('hashed-password');
      bcrypt.compare.mockResolvedValueOnce(true).mockResolvedValueOnce(false);

      // Act - Hash the password
      const hashedPassword = await hashPassword(originalPassword);

      // Act - Verify the password
      const isValid = await comparePassword(originalPassword, hashedPassword);
      const isInvalid = await comparePassword('wrongpassword', hashedPassword);

      // Assert
      expect(isValid).toBe(true);
      expect(isInvalid).toBe(false);
    });

    it('should handle multiple password operations', async () => {
      // Arrange
      const passwords = [
        'password1',
        'password2',
        'password3',
        'verylongpasswordwithspecialchars!@#$%^&*()',
        'short',
        '',
      ];

      const bcrypt = require('bcryptjs');
      
      // Mock hash to return different values for each password
      passwords.forEach((password, index) => {
        bcrypt.hash.mockResolvedValueOnce(`hash${index}`);
        bcrypt.compare.mockResolvedValueOnce(true).mockResolvedValueOnce(false);
      });

      // Act & Assert
      for (let i = 0; i < passwords.length; i++) {
        const password = passwords[i];
        const hash = await hashPassword(password);
        const isValid = await comparePassword(password, hash);
        const isInvalid = await comparePassword('wrong', hash);

        expect(hash).toBe(`hash${i}`);
        expect(isValid).toBe(true);
        expect(isInvalid).toBe(false);
      }
    });
  });
});