import { Test, TestingModule } from '@nestjs/testing';
import { JwtStrategy } from './jwt.strategy';
import { AppConfigService } from '../config/config.service';
import { UserRole } from '../common/enums/user-role.enum';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;
  let configService: jest.Mocked<AppConfigService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        {
          provide: AppConfigService,
          useValue: {
            jwtSecret: 'test-secret',
          },
        },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
    configService = module.get(AppConfigService);
  });

  it('should be defined', () => {
    expect(strategy).toBeDefined();
  });

  describe('validate', () => {
    it('should return user object with userId and role', async () => {
      // Arrange
      const payload = {
        sub: 'user-id',
        role: UserRole.USER,
      };

      // Act
      const result = await strategy.validate(payload);

      // Assert
      expect(result).toEqual({
        userId: 'user-id',
        role: 'USER',
      });
    });

    it('should handle ADMIN role', async () => {
      // Arrange
      const payload = {
        sub: 'admin-id',
        role: UserRole.ADMIN,
      };

      // Act
      const result = await strategy.validate(payload);

      // Assert
      expect(result).toEqual({
        userId: 'admin-id',
        role: 'ADMIN',
      });
    });

    it('should handle different user IDs', async () => {
      // Arrange
      const payload = {
        sub: 'different-user-id',
        role: UserRole.USER,
      };

      // Act
      const result = await strategy.validate(payload);

      // Assert
      expect(result).toEqual({
        userId: 'different-user-id',
        role: 'USER',
      });
    });
  });
});
