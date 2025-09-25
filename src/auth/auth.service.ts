import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { comparePassword, hashPassword } from '../common/utils/password.util';
import { UserRole } from '../common/enums/user-role.enum';
import { AuthResponse } from '../users/interfaces/user.interface';
import { AppLoggerService } from '../common/logger/app-logger.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly jwt: JwtService,
    private readonly logger: AppLoggerService,
  ) {
    this.logger.setContext('AuthService');
  }

  async signup(email: string, password: string, correlationId?: string): Promise<AuthResponse> {
    this.logger.auth('User signup attempt', { email, role: UserRole.USER, correlationId });
    const exists = await this.users.findByEmail(email);
    if (exists) {
      this.logger.warn('Signup failed - email already exists', { email, correlationId });
      throw new ConflictException('Email already registered');
    }

    const hash = await hashPassword(password);
    const user = await this.users.create({ email, passwordHash: hash, role: UserRole.USER });

    this.logger.auth('User signup successful', { userId: user.id, email: user.email, role: user.role, correlationId });
    return { 
      access_token: await this.sign(user.id, user.role)
    };
  }

  async login(email: string, password: string, correlationId?: string): Promise<AuthResponse> {
    this.logger.auth('User login attempt', { email, correlationId });
    const user = await this.users.findByEmail(email);
    if (!user) {
      this.logger.warn('Login failed - user not found', { email, correlationId });
      throw new UnauthorizedException('Invalid credentials');
    }

    const ok = await comparePassword(password, user.passwordHash);
    if (!ok) {
      this.logger.warn('Login failed - invalid password', { email, userId: user.id, correlationId });
      throw new UnauthorizedException('Invalid credentials');
    }

    this.logger.auth('User login successful', { userId: user.id, email: user.email, role: user.role, correlationId });
    return { 
      access_token: await this.sign(user.id, user.role)
    };
  }

  private sign(sub: string, role: UserRole): Promise<string> {
    return this.jwt.signAsync({ sub, role });
  }
}