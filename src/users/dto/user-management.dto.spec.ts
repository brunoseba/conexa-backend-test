import { validate } from 'class-validator';
import { CreateUserByAdminDto, UpdateUserDto, UpdateUserRoleDto } from './user-management.dto';
import { UserRole } from '../../common/enums/user-role.enum';

describe('User Management DTOs', () => {
  describe('CreateUserByAdminDto', () => {
    it('should be valid with correct data', async () => {
      // Arrange
      const dto = new CreateUserByAdminDto();
      dto.email = 'test@example.com';
      dto.password = 'password123';
      dto.role = UserRole.USER;

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    it('should be valid with ADMIN role', async () => {
      // Arrange
      const dto = new CreateUserByAdminDto();
      dto.email = 'admin@example.com';
      dto.password = 'password123';
      dto.role = UserRole.ADMIN;

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    it('should fail with invalid email', async () => {
      // Arrange
      const dto = new CreateUserByAdminDto();
      dto.email = 'invalid-email';
      dto.password = 'password123';
      dto.role = UserRole.USER;

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('email');
    });

    it('should fail with short password', async () => {
      // Arrange
      const dto = new CreateUserByAdminDto();
      dto.email = 'test@example.com';
      dto.password = '123';
      dto.role = UserRole.USER;

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('password');
    });

    it('should fail with invalid role', async () => {
      // Arrange
      const dto = new CreateUserByAdminDto();
      dto.email = 'test@example.com';
      dto.password = 'password123';
      dto.role = 'INVALID_ROLE' as UserRole;

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('role');
    });
  });

  describe('UpdateUserDto', () => {
    it('should be valid with partial data', async () => {
      // Arrange
      const dto = new UpdateUserDto();
      dto.email = 'updated@example.com';

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    it('should be valid with all data', async () => {
      // Arrange
      const dto = new UpdateUserDto();
      dto.email = 'updated@example.com';
      dto.password = 'newpassword123';
      dto.role = UserRole.ADMIN;

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    it('should be valid with empty object', async () => {
      // Arrange
      const dto = new UpdateUserDto();

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    it('should fail with invalid email', async () => {
      // Arrange
      const dto = new UpdateUserDto();
      dto.email = 'invalid-email';

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('email');
    });

    it('should fail with short password', async () => {
      // Arrange
      const dto = new UpdateUserDto();
      dto.password = '123';

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('password');
    });

    it('should fail with invalid role', async () => {
      // Arrange
      const dto = new UpdateUserDto();
      dto.role = 'INVALID_ROLE' as UserRole;

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('role');
    });
  });

  describe('UpdateUserRoleDto', () => {
    it('should be valid with USER role', async () => {
      // Arrange
      const dto = new UpdateUserRoleDto();
      dto.role = UserRole.USER;

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    it('should be valid with ADMIN role', async () => {
      // Arrange
      const dto = new UpdateUserRoleDto();
      dto.role = UserRole.ADMIN;

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    it('should fail with invalid role', async () => {
      // Arrange
      const dto = new UpdateUserRoleDto();
      dto.role = 'INVALID_ROLE' as UserRole;

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('role');
    });

    it('should fail with undefined role', async () => {
      // Arrange
      const dto = new UpdateUserRoleDto();

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('role');
    });
  });
});
