import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../src/auth/auth.service';
import { UsersService } from '../src/users/users.service';
import { MoviesService } from '../src/movies/movies.service';
import { SyncService } from '../src/sync/sync.service';
import { JwtService } from '@nestjs/jwt';
import { UserRole } from '../src/common/enums/user-role.enum';

describe('E2E Tests', () => {
  let authService: AuthService;
  let usersService: UsersService;
  let moviesService: MoviesService;
  let syncService: SyncService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        UsersService,
        MoviesService,
        SyncService,
        {
          provide: JwtService,
          useValue: {
            signAsync: jest.fn().mockResolvedValue('mock-jwt-token'),
          },
        },
        {
          provide: 'UsersRepository',
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
            find: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: 'MoviesRepository',
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
            find: jest.fn(),
            findAndCount: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: 'CacheManager',
          useValue: {
            get: jest.fn(),
            set: jest.fn(),
            del: jest.fn(),
          },
        },
        {
          provide: 'SwapiClient',
          useValue: {
            listFilms: jest.fn(),
            healthCheck: jest.fn(),
          },
        },
      ],
    }).compile();

    authService = moduleFixture.get<AuthService>(AuthService);
    usersService = moduleFixture.get<UsersService>(UsersService);
    moviesService = moduleFixture.get<MoviesService>(MoviesService);
    syncService = moduleFixture.get<SyncService>(SyncService);
  });

  describe('Complete User Journey', () => {
    it('should complete full user registration and authentication flow', async () => {
      // 1. User registration
      const signupResult = await authService.signup('journey@test.com', 'password123', UserRole.USER);
      expect(signupResult).toHaveProperty('access_token');
      expect(signupResult).toHaveProperty('user');
      expect(signupResult.user?.email).toBe('journey@test.com');
      expect(signupResult.user?.role).toBe(UserRole.USER);

      // 2. User login
      const loginResult = await authService.login('journey@test.com', 'password123');
      expect(loginResult).toHaveProperty('access_token');
      expect(loginResult).toHaveProperty('user');
      expect(loginResult.user?.email).toBe('journey@test.com');
    });
  });

  describe('Complete Admin Journey', () => {
    it('should complete full admin operations flow', async () => {
      // 1. Admin registration
      const adminSignup = await authService.signup('admin@test.com', 'password123', UserRole.ADMIN);
      expect(adminSignup.user?.role).toBe(UserRole.ADMIN);

      // 2. Admin login
      const adminLogin = await authService.login('admin@test.com', 'password123');
      expect(adminLogin.user?.role).toBe(UserRole.ADMIN);

      // 3. Create user by admin
      const createUserResult = await usersService.createByAdmin({
        email: 'admincreated@test.com',
        password: 'password123',
        role: UserRole.USER,
      });
      expect(createUserResult).toHaveProperty('email', 'admincreated@test.com');

      // 4. Update user role
      const updateRoleResult = await usersService.updateRole(createUserResult.id, UserRole.ADMIN);
      expect(updateRoleResult.role).toBe(UserRole.ADMIN);
    });
  });

  describe('Error Handling and Edge Cases', () => {
    it('should handle authentication errors gracefully', async () => {
      // Test invalid credentials
      await expect(authService.login('nonexistent@test.com', 'wrongpassword')).rejects.toThrow();
    });

    it('should handle user management errors gracefully', async () => {
      // Test user not found
      await expect(usersService.findById('nonexistent-id')).rejects.toThrow();
    });
  });

  describe('Performance Tests', () => {
    it('should handle multiple operations within reasonable time', async () => {
      const startTime = Date.now();

      // Perform multiple operations
      await authService.signup('perf@test.com', 'password123', UserRole.USER);
      await authService.login('perf@test.com', 'password123');

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Should complete within 5 seconds
      expect(duration).toBeLessThan(5000);
    });
  });
});