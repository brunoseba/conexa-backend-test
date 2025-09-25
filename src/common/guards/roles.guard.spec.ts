import { Test, TestingModule } from '@nestjs/testing';
import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';
import { UserRole } from '../enums/user-role.enum';

describe('RolesGuard', () => {
  let guard: RolesGuard;
  let reflector: Reflector;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RolesGuard,
        Reflector,
      ],
    }).compile();

    guard = module.get<RolesGuard>(RolesGuard);
    reflector = module.get<Reflector>(Reflector);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(guard).toBeDefined();
  });

  describe('canActivate', () => {
    it('should allow access when no roles are required', () => {
      // Arrange
      const context = createMockExecutionContext();
      const getAllAndMergeSpy = jest.spyOn(reflector, 'getAllAndMerge').mockReturnValue([]);

      // Act
      const result = guard.canActivate(context);

      // Assert
      expect(result).toBe(true);
      expect(getAllAndMergeSpy).toHaveBeenCalled();
    });


    it('should deny access when user does not have required role', () => {
      // Arrange
      const context = createMockExecutionContext({
        user: { userId: 'user-id', role: UserRole.USER },
      });
      const getAllAndMergeSpy = jest.spyOn(reflector, 'getAllAndMerge').mockReturnValue([UserRole.ADMIN]);

      // Act
      const result = guard.canActivate(context);

      // Assert
      expect(result).toBe(false);
      expect(getAllAndMergeSpy).toHaveBeenCalled();
    });

    it('should deny access when user has no role', () => {
      // Arrange
      const context = createMockExecutionContext({
        user: { userId: 'user-id' },
      });
      const getAllAndMergeSpy = jest.spyOn(reflector, 'getAllAndMerge').mockReturnValue([UserRole.ADMIN]);

      // Act
      const result = guard.canActivate(context);

      // Assert
      expect(result).toBe(false);
      expect(getAllAndMergeSpy).toHaveBeenCalled();
    });

    it('should deny access when no user is present', () => {
      // Arrange
      const context = createMockExecutionContext({});
      const getAllAndMergeSpy = jest.spyOn(reflector, 'getAllAndMerge').mockReturnValue([UserRole.ADMIN]);

      // Act
      const result = guard.canActivate(context);

      // Assert
      expect(result).toBe(false);
      expect(getAllAndMergeSpy).toHaveBeenCalled();
    });
  });

  function createMockExecutionContext(user?: any): ExecutionContext {
    return {
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
      getHandler: () => ({}),
      getClass: () => ({}),
    } as ExecutionContext;
  }
});
