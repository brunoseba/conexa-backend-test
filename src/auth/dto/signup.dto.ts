import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, MaxLength, Matches } from 'class-validator';

export class SignupDto {
  @ApiProperty({ 
    example: 'user@example.com',
    description: 'User email address (must be unique in the system)',
    format: 'email'
  })
  @IsEmail({}, { message: 'Must provide a valid email' })
  @MaxLength(100, { message: 'Email cannot exceed 100 characters' })
  email: string;

  @ApiProperty({ 
    example: 'Secret123',
    description: 'User password (minimum 6 characters, must contain at least one letter and one number)',
    minLength: 6,
    maxLength: 50
  })
  @IsString({ message: 'Password must be a text string' })
  @MinLength(6, { message: 'Password must have at least 6 characters' })
  @MaxLength(50, { message: 'Password cannot exceed 50 characters' })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]/, {
    message: 'Password must contain at least one letter and one number'
  })
  password: string;
}