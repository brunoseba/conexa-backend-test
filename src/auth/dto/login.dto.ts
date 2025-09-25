import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, MaxLength, IsNotEmpty } from 'class-validator';

export class LoginDto {
  @ApiProperty({ 
    example: 'admin@example.com',
    description: 'User email address',
    format: 'email'
  })
  @IsEmail({}, { message: 'Must provide a valid email' })
  @IsNotEmpty({ message: 'Email is required' })
  @MaxLength(100, { message: 'Email cannot exceed 100 characters' })
  email: string;

  @ApiProperty({ 
    example: 'Secret123',
    description: 'User password'
  })
  @IsString({ message: 'Password must be a text string' })
  @IsNotEmpty({ message: 'Password is required' })
  @MinLength(1, { message: 'Password cannot be empty' })
  @MaxLength(50, { message: 'Password cannot exceed 50 characters' })
  password: string;
}