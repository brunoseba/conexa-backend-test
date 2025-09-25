import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { CreateUserByAdminDto, UpdateUserDto } from './dto/user-management.dto';
import { 
  mockUser, 
  mockAuthenticatedUser, 
  mockCreateUserByAdminDto, 
  mockUpdateUserDto,
  mockProfileResponse,
  mockSafeUserResponse,
  mockUsersService,
  VALID_UUID,
  resetAllMocks 
} from '../../test/mocks';

describe('UsersController', () => {
  let controller: UsersController;
  let usersService: jest.Mocked<UsersService>;

  beforeEach(async () => {
    resetAllMocks();
    
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [
        { provide: UsersService, useValue: mockUsersService },
      ],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    usersService = module.get(UsersService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getAllUsers', () => {
    it('should return all users', async () => {
      const mockUsers = [mockUser];
      mockUsersService.findAll.mockResolvedValue(mockUsers);

      const result = await controller.getAllUsers();

      expect(result).toBe(mockUsers);
      expect(mockUsersService.findAll).toHaveBeenCalled();
    });
  });

  describe('getUserById', () => {
    it('should return a specific user', async () => {
      const userId = VALID_UUID;
      mockUsersService.findById.mockResolvedValue(mockUser);

      const result = await controller.getUserById(userId);

      expect(result).toBe(mockUser);
      expect(mockUsersService.findById).toHaveBeenCalledWith(userId);
    });
  });

  describe('getMyProfile', () => {
    it('should return current user profile without sensitive fields', async () => {
      mockUsersService.findProfileById.mockResolvedValue(mockProfileResponse);

      const result = await controller.getMyProfile(mockAuthenticatedUser);

      expect(result).toEqual(mockProfileResponse);
      expect(mockUsersService.findProfileById).toHaveBeenCalledWith(mockAuthenticatedUser.userId);
    });
  });

  describe('createUser', () => {
    it('should create a new user by admin', async () => {
      mockUsersService.createByAdmin.mockResolvedValue(mockUser);

      const result = await controller.createUser(mockCreateUserByAdminDto);

      expect(result).toBe(mockUser);
      expect(mockUsersService.createByAdmin).toHaveBeenCalledWith(mockCreateUserByAdminDto);
    });
  });

  describe('updateUser', () => {
    it('should update user by admin and return without sensitive fields', async () => {
      const userId = VALID_UUID;
      mockUsersService.updateByAdminAndReturn.mockResolvedValue(mockSafeUserResponse);

      const result = await controller.updateUser(userId, mockUpdateUserDto);

      expect(result).toEqual(mockSafeUserResponse);
      expect(mockUsersService.updateByAdminAndReturn).toHaveBeenCalledWith(userId, mockUpdateUserDto);
    });
  });

  describe('deleteUser', () => {
    it('should delete user by admin', async () => {
      const userId = VALID_UUID;
      const deleteResponse = { deleted: true };

      mockUsersService.deleteByAdmin.mockResolvedValue(deleteResponse);

      const result = await controller.deleteUser(userId);

      expect(result).toBe(deleteResponse);
      expect(mockUsersService.deleteByAdmin).toHaveBeenCalledWith(userId);
    });
  });

  describe('updateMyProfile', () => {
    it('should update current user profile and return without sensitive fields', async () => {
      const updateUserDto: UpdateUserDto = {
        email: 'updated@example.com',
        password: 'newpassword123',
      };

      const profileData = {
        email: 'updated@example.com',
        createdAt: mockUser.createdAt,
        updatedAt: new Date()
      };
      mockUsersService.updateProfileAndReturn.mockResolvedValue(profileData);

      const result = await controller.updateMyProfile(mockAuthenticatedUser, updateUserDto);

      expect(result).toEqual(profileData);
      expect(mockUsersService.updateProfileAndReturn).toHaveBeenCalledWith(mockAuthenticatedUser.userId, updateUserDto);
    });
  });
});