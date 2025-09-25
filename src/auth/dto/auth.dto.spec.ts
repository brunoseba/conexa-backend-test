import { validate } from 'class-validator';
import { SignupDto } from './signup.dto';
import { LoginDto } from './login.dto';

describe('Auth DTOs', () => {
  describe('SignupDto', () => {
    it('should be valid with correct data', async () => {
      const dto = new SignupDto();
      dto.email = 'test@example.com';
      dto.password = 'password123';

      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });

    it('should fail with invalid email', async () => {
      const dto = new SignupDto();
      dto.email = 'invalid-email';
      dto.password = 'password123';

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('email');
      expect(errors[0].constraints?.isEmail).toBe('Must provide a valid email');
    });

    it('should fail with short password', async () => {
      const dto = new SignupDto();
      dto.email = 'test@example.com';
      dto.password = '123';

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('password');
      expect(errors[0].constraints?.minLength).toBe('Password must have at least 6 characters');
    });

    it('should fail with password without letters and numbers', async () => {
      const dto = new SignupDto();
      dto.email = 'test@example.com';
      dto.password = 'abcdef';

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('password');
      expect(errors[0].constraints?.matches).toBe('Password must contain at least one letter and one number');
    });

    it('should fail with email too long', async () => {
      const dto = new SignupDto();
      dto.email = 'a'.repeat(101) + '@example.com';
      dto.password = 'password123';

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('email');
      expect(errors[0].constraints?.maxLength).toBe('Email cannot exceed 100 characters');
    });
  });

  describe('LoginDto', () => {
    it('should be valid with correct data', async () => {
      const dto = new LoginDto();
      dto.email = 'test@example.com';
      dto.password = 'password123';

      const errors = await validate(dto);

      expect(errors).toHaveLength(0);
    });

    it('should fail with invalid email', async () => {
      const dto = new LoginDto();
      dto.email = 'invalid-email';
      dto.password = 'password123';

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('email');
      expect(errors[0].constraints?.isEmail).toBe('Must provide a valid email');
    });

    it('should fail with empty password', async () => {
      const dto = new LoginDto();
      dto.email = 'test@example.com';
      dto.password = '';

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('password');
      expect(errors[0].constraints?.isNotEmpty).toBe('Password is required');
    });

    it('should fail with email too long', async () => {
      const dto = new LoginDto();
      dto.email = 'a'.repeat(101) + '@example.com';
      dto.password = 'password123';

      const errors = await validate(dto);

      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('email');
      expect(errors[0].constraints?.maxLength).toBe('Email cannot exceed 100 characters');
    });
  });
});