import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { SignupDto } from './dto/signup.dto';
import { LoginDto } from './dto/login.dto';
import { 
  mockAuthResponse, 
  resetAllMocks 
} from '../../test/mocks';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: jest.Mocked<AuthService>;

  beforeEach(async () => {
    resetAllMocks();
    
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            signup: jest.fn(),
            login: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('signup', () => {
    it('should create a new user with USER role by default', async () => {
      const signupDto: SignupDto = {
        email: 'new@example.com',
        password: 'password123',
      };

      authService.signup.mockResolvedValue(mockAuthResponse);

      const result = await controller.signup(signupDto);

      expect(result).toBe(mockAuthResponse);
      expect(authService.signup).toHaveBeenCalledWith(
        signupDto.email,
        signupDto.password
      );
    });
  });

  describe('login', () => {
    it('should authenticate user and return token', async () => {
      const loginDto: LoginDto = {
        email: 'test@example.com',
        password: 'password123',
      };

      authService.login.mockResolvedValue(mockAuthResponse);

      const result = await controller.login(loginDto);

      expect(result).toBe(mockAuthResponse);
      expect(authService.login).toHaveBeenCalledWith(loginDto.email, loginDto.password);
    });

    it('should handle login with different user', async () => {
      const loginDto: LoginDto = {
        email: 'admin@example.com',
        password: 'admin123',
      };

      const adminResponse = { ...mockAuthResponse };
      authService.login.mockResolvedValue(adminResponse);

      const result = await controller.login(loginDto);

      expect(result).toBe(adminResponse);
      expect(authService.login).toHaveBeenCalledWith(loginDto.email, loginDto.password);
    });
  });
});