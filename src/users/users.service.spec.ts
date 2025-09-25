import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersService } from './users.service';
import { User } from './entities/user.entity';
import { UserRole } from '../common/enums/user-role.enum';
import { UserCreateData, UserUpdateData } from './interfaces/user.interface';
import { CreateUserByAdminDto, UpdateUserDto } from './dto/user-management.dto';
import { 
  UserNotFoundException
} from '../common/exceptions/domain.exceptions';
import { DatabaseOperationException } from '../common/exceptions/infrastructure.exceptions';
import { AppLoggerService } from '../common/logger/app-logger.service';
import { 
  mockUser, 
  mockCreateUserByAdminDto, 
  mockUpdateUserDto,
  mockAppLoggerService,
  VALID_UUID,
  resetAllMocks,
  createMockRepository 
} from '../../test/mocks';

jest.mock('bcryptjs', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

import * as bcrypt from 'bcryptjs';

describe('UsersService', () => {
  let service: UsersService;
  let repository: jest.Mocked<Repository<User>>;

  beforeEach(async () => {
    resetAllMocks();
    
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: createMockRepository(),
        },
        {
          provide: AppLoggerService,
          useValue: mockAppLoggerService,
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    repository = module.get(getRepositoryToken(User));
  });

  describe('create', () => {
    it('should create a new user', async () => {
      const userData: UserCreateData = {
        email: 'new@example.com',
        passwordHash: 'hashed-password',
        role: UserRole.USER,
      };

      repository.create.mockReturnValue(mockUser as any);
      repository.save.mockResolvedValue(mockUser);

      const result = await service.create(userData);

      expect(result).toBe(mockUser);
      expect(repository.create).toHaveBeenCalledWith(userData);
      expect(repository.save).toHaveBeenCalledWith(mockUser);
    });
  });

  describe('findByEmail', () => {
    it('should return user when found', async () => {
      const email = 'test@example.com';
      repository.findOne.mockResolvedValue(mockUser);

      const result = await service.findByEmail(email);

      expect(result).toBe(mockUser);
      expect(repository.findOne).toHaveBeenCalledWith({ where: { email } });
    });

    it('should return null when user not found', async () => {
      const email = 'notfound@example.com';
      repository.findOne.mockResolvedValue(null);

      const result = await service.findByEmail(email);

      expect(result).toBeNull();
    });

    it('should throw DatabaseOperationException on error', async () => {
      const email = 'test@example.com';
      const error = new Error('Database error');
      repository.findOne.mockRejectedValue(error);

      await expect(service.findByEmail(email)).rejects.toThrow(DatabaseOperationException);
    });
  });

  describe('findById', () => {
    it('should return user when found', async () => {
      const userId = VALID_UUID;
      repository.findOne.mockResolvedValue(mockUser);

      const result = await service.findById(userId);

      expect(result).toBe(mockUser);
      expect(repository.findOne).toHaveBeenCalledWith({ where: { id: userId } });
    });

    it('should throw UserNotFoundException when user not found', async () => {
      const userId = VALID_UUID;
      repository.findOne.mockResolvedValue(null);

      await expect(service.findById(userId)).rejects.toThrow(UserNotFoundException);
    });
  });

  describe('findProfileById', () => {
    it('should return user profile without sensitive fields', async () => {
      const userId = VALID_UUID;
      repository.findOne.mockResolvedValue(mockUser);

      const result = await service.findProfileById(userId);

      expect(result).toEqual({
        email: mockUser.email,
        createdAt: mockUser.createdAt,
        updatedAt: mockUser.updatedAt
      });
      expect(repository.findOne).toHaveBeenCalledWith({ 
        where: { id: userId },
        select: ['email', 'createdAt', 'updatedAt']
      });
    });
  });

  describe('createByAdmin', () => {
    it('should create user by admin', async () => {
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');
      repository.create.mockReturnValue(mockUser as any);
      repository.save.mockResolvedValue(mockUser);

      const result = await service.createByAdmin(mockCreateUserByAdminDto);

      expect(result).toBe(mockUser);
      expect(repository.create).toHaveBeenCalledWith({
        email: mockCreateUserByAdminDto.email,
        passwordHash: 'hashed-password',
        role: mockCreateUserByAdminDto.role,
      });
    });
  });

  describe('updateByAdmin', () => {
    it('should update user by admin', async () => {
      const userId = VALID_UUID;
      const updateData: UserUpdateData = { email: 'updated@example.com' };
      
      repository.findOne.mockResolvedValue(mockUser);
      repository.save.mockResolvedValue({ ...mockUser, ...updateData });

      const result = await service.updateByAdmin(userId, mockUpdateUserDto);

      expect(result).toBeDefined();
      expect(repository.findOne).toHaveBeenCalledWith({ where: { id: userId } });
    });
  });

  describe('updateProfile', () => {
    it('should update user profile', async () => {
      const userId = VALID_UUID;
      const updateData: UserUpdateData = { email: 'updated@example.com' };
      
      repository.findOne.mockResolvedValue(mockUser);
      repository.save.mockResolvedValue({ ...mockUser, ...updateData });

      const result = await service.updateProfile(userId, {
        email: 'updated@example.com',
        password: 'newpassword'
      });

      expect(result).toBeDefined();
    });
  });

  describe('delete', () => {
    it('should delete user and return true', async () => {
      const userId = VALID_UUID;
      repository.delete.mockResolvedValue({ affected: 1 } as any);

      const result = await service.delete(userId);

      expect(result).toBe(true);
      expect(repository.delete).toHaveBeenCalledWith(userId);
    });

    it('should return false when user not found', async () => {
      const userId = VALID_UUID;
      repository.delete.mockResolvedValue({ affected: 0 } as any);

      const result = await service.delete(userId);

      expect(result).toBe(false);
      expect(repository.delete).toHaveBeenCalledWith(userId);
    });

    it('should throw DatabaseOperationException on database error', async () => {
      const userId = VALID_UUID;
      const error = new Error('Database error');
      repository.delete.mockRejectedValue(error);

      await expect(service.delete(userId)).rejects.toThrow(DatabaseOperationException);
    });
  });
});