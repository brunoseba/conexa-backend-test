import { UserRole } from '../../src/common/enums/user-role.enum';
import { User } from '../../src/users/entities/user.entity';
import { CreateUserByAdminDto } from '../../src/users/dto/create-user-by-admin.dto';
import { UpdateUserDto } from '../../src/users/dto/update-user.dto';
import { UpdateProfileDto } from '../../src/users/dto/update-profile.dto';
import { VALID_UUID, VALID_UUID_2 } from './index';

export const mockUser: User = {
  id: VALID_UUID,
  email: 'test@example.com',
  passwordHash: 'hashed-password',
  role: UserRole.USER,
  createdAt: new Date('2025-09-25T15:00:42.837Z'),
  updatedAt: new Date('2025-09-25T15:00:42.837Z'),
};

export const mockAdminUser: User = {
  id: VALID_UUID_2,
  email: 'admin@example.com',
  passwordHash: 'hashed-admin-password',
  role: UserRole.ADMIN,
  createdAt: new Date('2025-09-25T15:00:42.837Z'),
  updatedAt: new Date('2025-09-25T15:00:42.837Z'),
};

export const mockAuthenticatedUser = {
  userId: VALID_UUID,
  role: UserRole.USER,
};

export const mockCreateUserByAdminDto: CreateUserByAdminDto = {
  email: 'new@example.com',
  password: 'password123',
  role: UserRole.USER,
};

export const mockUpdateUserDto: UpdateUserDto = {
  email: 'updated@example.com',
  password: 'newpassword123',
  role: UserRole.ADMIN,
};

export const mockUpdateProfileDto: UpdateProfileDto = {
  email: 'updated@example.com',
  password: 'newpassword123',
};

export const mockProfileResponse = {
  email: 'test@example.com',
  createdAt: new Date('2025-09-25T15:00:42.837Z'),
  updatedAt: new Date('2025-09-25T15:00:42.837Z'),
};

export const mockSafeUserResponse = {
  id: VALID_UUID,
  email: 'test@example.com',
  role: UserRole.USER,
  createdAt: new Date('2025-09-25T15:00:42.837Z'),
  updatedAt: new Date('2025-09-25T15:00:42.837Z'),
};

export const mockUsersService = {
  findAll: jest.fn(),
  findById: jest.fn(),
  findProfileById: jest.fn(),
  findByEmail: jest.fn(),
  create: jest.fn(),
  createByAdmin: jest.fn(),
  update: jest.fn(),
  updateByAdmin: jest.fn(),
  updateByAdminAndReturn: jest.fn(),
  updateProfile: jest.fn(),
  updateProfileAndReturn: jest.fn(),
  updateRole: jest.fn(),
  delete: jest.fn(),
  deleteByAdmin: jest.fn(),
};
