import { Test, TestingModule } from '@nestjs/testing';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { AppLoggerService } from '../common/logger/app-logger.service';
import { 
  mockUser, 
  mockUsersService, 
  mockJwtService, 
  mockAppLoggerService,
  resetAllMocks 
} from '../../test/mocks';

jest.mock('bcryptjs', () => ({
  compare: jest.fn(),
  hash: jest.fn(),
}));

import * as bcrypt from 'bcryptjs';

describe('AuthService', () => {
  let service: AuthService;
  let usersService: jest.Mocked<UsersService>;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(async () => {
    resetAllMocks();
    
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: AppLoggerService, useValue: mockAppLoggerService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get(UsersService);
    jwtService = module.get(JwtService);
  });

  describe('signup', () => {
    it('should create a new user with USER role and return auth response', async () => {
      const email = 'new@example.com';
      const password = 'password123';
      const token = 'jwt-token';

      mockUsersService.findByEmail.mockResolvedValue(null);
      mockUsersService.create.mockResolvedValue(mockUser);
      mockJwtService.signAsync.mockResolvedValue(token);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-password');

      const result = await service.signup(email, password);

      expect(result).toEqual({
        access_token: token,
      });
      expect(mockUsersService.findByEmail).toHaveBeenCalledWith(email);
      expect(mockUsersService.create).toHaveBeenCalledWith({
        email,
        passwordHash: 'hashed-password',
        role: 'USER',
      });
      expect(mockJwtService.signAsync).toHaveBeenCalledWith({
        sub: mockUser.id,
        role: mockUser.role,
      });
    });

    it('should throw ConflictException when email already exists', async () => {
      const email = 'existing@example.com';
      const password = 'password123';

      mockUsersService.findByEmail.mockResolvedValue(mockUser);

      await expect(service.signup(email, password)).rejects.toThrow(
        ConflictException,
      );
      expect(mockUsersService.findByEmail).toHaveBeenCalledWith(email);
      expect(mockUsersService.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('should return auth response for valid credentials', async () => {
      const email = 'test@example.com';
      const password = 'password123';
      const token = 'jwt-token';

      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      mockJwtService.signAsync.mockResolvedValue(token);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.login(email, password);

      expect(result).toEqual({
        access_token: token,
      });
      expect(mockUsersService.findByEmail).toHaveBeenCalledWith(email);
      expect(mockJwtService.signAsync).toHaveBeenCalledWith({
        sub: mockUser.id,
        role: mockUser.role,
      });
    });

    it('should throw UnauthorizedException when user not found', async () => {
      const email = 'notfound@example.com';
      const password = 'password123';

      mockUsersService.findByEmail.mockResolvedValue(null);

      await expect(service.login(email, password)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(mockUsersService.findByEmail).toHaveBeenCalledWith(email);
    });

    it('should throw UnauthorizedException when password is invalid', async () => {
      const email = 'test@example.com';
      const password = 'wrongpassword';

      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(service.login(email, password)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(mockUsersService.findByEmail).toHaveBeenCalledWith(email);
    });
  });

  describe('sign (private method)', () => {
    it('should sign JWT with correct payload', async () => {
      const sub = 'user-id';
      const role = 'ADMIN';
      const token = 'jwt-token';

      mockJwtService.signAsync.mockResolvedValue(token);

      const result = await (service as any).sign(sub, role);

      expect(result).toBe(token);
      expect(mockJwtService.signAsync).toHaveBeenCalledWith({ sub, role });
    });
  });
});