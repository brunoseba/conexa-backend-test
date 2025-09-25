import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../src/auth/auth.service';
import { UsersService } from '../src/users/users.service';
import { JwtService } from '@nestjs/jwt';
import { AppLoggerService } from '../src/common/logger/app-logger.service';
import { 
  mockUser, 
  mockUsersService, 
  mockJwtService, 
  mockAppLoggerService,
  resetAllMocks 
} from './mocks';

describe('Auth Integration Tests', () => {
  let authService: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;

  beforeAll(async () => {
    resetAllMocks();
    
    const moduleFixture: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: AppLoggerService, useValue: mockAppLoggerService },
      ],
    }).compile();

    authService = moduleFixture.get<AuthService>(AuthService);
    usersService = moduleFixture.get<UsersService>(UsersService);
    jwtService = moduleFixture.get<JwtService>(JwtService);
  });

  describe('AuthService Integration', () => {
    it('should handle complete signup flow', async () => {
      const email = 'integration@test.com';
      const password = 'password123';
      const token = 'jwt-token';

      mockUsersService.findByEmail.mockResolvedValue(null);
      mockUsersService.create.mockResolvedValue(mockUser);
      mockJwtService.signAsync.mockResolvedValue(token);

      const result = await authService.signup(email, password);

      expect(result).toHaveProperty('access_token', token);
      expect(result).not.toHaveProperty('user');
    });

    it('should handle complete login flow', async () => {
      const email = 'login@test.com';
      const password = 'password123';
      const token = 'jwt-token';

      mockUsersService.findByEmail.mockResolvedValue(mockUser);
      mockJwtService.signAsync.mockResolvedValue(token);

      const result = await authService.login(email, password);

      expect(result).toHaveProperty('access_token', token);
      expect(result).not.toHaveProperty('user');
    });
  });
});