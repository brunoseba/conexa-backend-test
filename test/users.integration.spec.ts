import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from '../src/users/users.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../src/users/entities/user.entity';
import { UserRole } from '../src/common/enums/user-role.enum';
import { CreateUserByAdminDto, UpdateUserDto } from '../src/users/dto/user-management.dto';

describe('Users Integration Tests', () => {
  let usersService: UsersService;
  let repository: Repository<User>;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: getRepositoryToken(User),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
            find: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    usersService = moduleFixture.get<UsersService>(UsersService);
    repository = moduleFixture.get(getRepositoryToken(User));
  });

  describe('UsersService Integration', () => {
    it('should handle complete user creation by admin flow', async () => {
      // Arrange
      const createUserDto: CreateUserByAdminDto = {
        email: 'integration@test.com',
        password: 'password123',
        role: UserRole.USER,
      };

      const mockUser: User = {
        id: 'user-id',
        email: createUserDto.email,
        passwordHash: 'hashed-password',
        role: createUserDto.role,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (usersService.findByEmail as jest.Mock).mockResolvedValue(null);
      (usersService.create as jest.Mock).mockResolvedValue(mockUser);

      // Act
      const result = await usersService.createByAdmin(createUserDto);

      // Assert
      expect(result).toEqual(mockUser);
      expect(usersService.findByEmail).toHaveBeenCalledWith(createUserDto.email);
    });

    it('should handle complete user update by admin flow', async () => {
      // Arrange
      const id = 'user-id';
      const updateUserDto: UpdateUserDto = {
        email: 'updated@test.com',
        password: 'newpassword123',
        role: UserRole.ADMIN,
      };

      const updatedUser: User = {
        id,
        email: updateUserDto.email!,
        passwordHash: 'new-hashed-password',
        role: updateUserDto.role!,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (usersService.findByEmail as jest.Mock).mockResolvedValue(null);
      (usersService.update as jest.Mock).mockResolvedValue(updatedUser);

      // Act
      const result = await usersService.updateByAdmin(id, updateUserDto);

      // Assert
      expect(result).toEqual(updatedUser);
      expect(usersService.findByEmail).toHaveBeenCalledWith(updateUserDto.email);
    });
  });
});