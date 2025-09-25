import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { UserCreateData, UserUpdateData } from './interfaces/user.interface';
import { UserRole } from '../common/enums/user-role.enum';
import { CreateUserByAdminDto, UpdateUserDto, UpdateProfileDto } from './dto/user-management.dto';
import { UserNotFoundException, EmailAlreadyExistsException } from '../common/exceptions/domain.exceptions';
import { DatabaseOperationException } from '../common/exceptions/infrastructure.exceptions';
import { comparePassword, hashPassword } from '../common/utils/password.util';
import { AppLoggerService } from '../common/logger/app-logger.service';

@Injectable()
export class UsersService {

  constructor(
    @InjectRepository(User) private readonly repo: Repository<User>,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext('UsersService');
  }

  async create(data: UserCreateData): Promise<User> {
    try {
      this.logger.database('Creating new user', { email: data.email, role: data.role });
      const u = this.repo.create(data);
      const user = await this.repo.save(u);
      this.logger.database('User created successfully', { userId: user.id, email: user.email });
      return user;
    } catch (error) {
      this.logger.error('Failed to create user', error.stack, { email: data.email });
      throw new DatabaseOperationException('create', error);
    }
  }

  async createByAdmin(createUserDto: CreateUserByAdminDto): Promise<User> {
    this.logger.business('Admin creating new user', { email: createUserDto.email, role: createUserDto.role });
    const exists = await this.findByEmail(createUserDto.email);
    if (exists) {
      this.logger.warn('Email already exists', { email: createUserDto.email });
      throw new EmailAlreadyExistsException(createUserDto.email);
    }

    const hash = await hashPassword(createUserDto.password);
    return this.create({
      email: createUserDto.email,
      passwordHash: hash,
      role: createUserDto.role,
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    try {
      return await this.repo.findOne({ where: { email } });
    } catch (error) {
      throw new DatabaseOperationException('findByEmail', error);
    }
  }

  async findById(id: string): Promise<User> {
    try {
      const user = await this.repo.findOne({ where: { id } });
      if (!user) {
        throw new UserNotFoundException(id);
      }
      return user;
    } catch (error) {
      if (error instanceof UserNotFoundException) {
        throw error;
      }
      throw new DatabaseOperationException('findById', error);
    }
  }

  async findProfileById(id: string): Promise<{ email: string; createdAt: Date; updatedAt: Date }> {
    try {
      const user = await this.repo.findOne({ 
        where: { id },
        select: ['email', 'createdAt', 'updatedAt']
      });
      if (!user) {
        throw new UserNotFoundException(id);
      }
      return {
        email: user.email,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      };
    } catch (error) {
      if (error instanceof UserNotFoundException) {
        throw error;
      }
      throw new DatabaseOperationException('findProfileById', error);
    }
  }

  async findAll(): Promise<User[]> {
    try {
      return await this.repo.find({
        select: ['id', 'email', 'role', 'createdAt', 'updatedAt'],
        order: { createdAt: 'DESC' }
      });
    } catch (error) {
      throw new DatabaseOperationException('findAll', error);
    }
  }

  async update(id: string, data: UserUpdateData): Promise<User> {
    try {
      const user = await this.findById(id);
      Object.assign(user, data);
      return await this.repo.save(user);
    } catch (error) {
      if (error instanceof UserNotFoundException) {
        throw error;
      }
      throw new DatabaseOperationException('update', error);
    }
  }

  async updateByAdmin(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const updateData: UserUpdateData = {};

    if (updateUserDto.email) {
      const exists = await this.findByEmail(updateUserDto.email);
      if (exists && exists.id !== id) {
        throw new EmailAlreadyExistsException(updateUserDto.email);
      }
      updateData.email = updateUserDto.email;
    }

    if (updateUserDto.password) {
      updateData.passwordHash = await hashPassword(updateUserDto.password);
    }

    if (updateUserDto.role) {
      updateData.role = updateUserDto.role;
    }

    return this.update(id, updateData);
  }

  async updateByAdminAndReturn(id: string, updateUserDto: UpdateUserDto): Promise<{ id: string; email: string; role: UserRole; createdAt: Date; updatedAt: Date }> {
    await this.updateByAdmin(id, updateUserDto);
    const user = await this.repo.findOne({ 
      where: { id },
      select: ['id', 'email', 'role', 'createdAt', 'updatedAt']
    });
    if (!user) {
      throw new UserNotFoundException(id);
    }
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }

  async updateProfile(userId: string, updateProfileDto: UpdateProfileDto): Promise<User> {
    const updateData: UserUpdateData = {};

    if (updateProfileDto.email) {
      const exists = await this.findByEmail(updateProfileDto.email);
      if (exists && exists.id !== userId) {
        throw new EmailAlreadyExistsException(updateProfileDto.email);
      }
      updateData.email = updateProfileDto.email;
    }

    if (updateProfileDto.password) {
      updateData.passwordHash = await hashPassword(updateProfileDto.password);
    }

    return this.update(userId, updateData);
  }

  async updateProfileAndReturn(userId: string, updateProfileDto: UpdateProfileDto): Promise<{ email: string; createdAt: Date; updatedAt: Date }> {
    await this.updateProfile(userId, updateProfileDto);
    return this.findProfileById(userId);
  }

  async updateRole(id: string, role: UserRole): Promise<User> {
    return this.update(id, { role });
  }

  async delete(id: string): Promise<boolean> {
    try {
      const result = await this.repo.delete(id);
      return (result.affected ?? 0) > 0;
    } catch (error) {
      throw new DatabaseOperationException('delete', error);
    }
  }

  async deleteByAdmin(id: string): Promise<{ deleted: boolean }> {
    const user = await this.findById(id);
    await this.delete(id);
    return { deleted: true };
  }

  async verifyPassword(user: User, password: string): Promise<boolean> {
    try {
      return await comparePassword(password, user.passwordHash);
    } catch (error) {
      throw new DatabaseOperationException('verifyPassword', error);
    }
  }
}