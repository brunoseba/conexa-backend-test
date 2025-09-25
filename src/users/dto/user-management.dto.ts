import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, MinLength, MaxLength, Matches } from 'class-validator';
import { UserRole } from '../../common/enums/user-role.enum';

export class CreateUserByAdminDto {
  @ApiProperty({ 
    example: 'user@example.com',
    description: 'Email del usuario (debe ser único)',
    format: 'email'
  })
  @IsEmail({}, { message: 'Debe proporcionar un email válido' })
  @MaxLength(100, { message: 'El email no puede exceder 100 caracteres' })
  email: string;

  @ApiProperty({ 
    example: 'Password123',
    description: 'Contraseña del usuario (mínimo 6 caracteres, debe contener al menos una letra y un número)',
    minLength: 6,
    maxLength: 50
  })
  @IsString({ message: 'La contraseña debe ser una cadena de texto' })
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  @MaxLength(50, { message: 'La contraseña no puede exceder 50 caracteres' })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]/, {
    message: 'La contraseña debe contener al menos una letra y un número'
  })
  password: string;

  @ApiProperty({ 
    enum: UserRole, 
    example: UserRole.USER,
    description: 'Rol del usuario en el sistema',
    enumName: 'UserRole'
  })
  @IsEnum(UserRole, { message: 'El rol debe ser USER o ADMIN' })
  role: UserRole;
}

export class UpdateUserDto {
  @ApiPropertyOptional({ 
    example: 'newemail@example.com',
    description: 'Nuevo email del usuario',
    format: 'email'
  })
  @IsOptional()
  @IsEmail({}, { message: 'Debe proporcionar un email válido' })
  @MaxLength(100, { message: 'El email no puede exceder 100 caracteres' })
  email?: string;

  @ApiPropertyOptional({ 
    example: 'NewPassword123',
    description: 'Nueva contraseña (mínimo 6 caracteres, debe contener al menos una letra y un número)',
    minLength: 6,
    maxLength: 50
  })
  @IsOptional()
  @IsString({ message: 'La contraseña debe ser una cadena de texto' })
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  @MaxLength(50, { message: 'La contraseña no puede exceder 50 caracteres' })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]/, {
    message: 'La contraseña debe contener al menos una letra y un número'
  })
  password?: string;

  @ApiPropertyOptional({ 
    enum: UserRole, 
    example: UserRole.USER,
    description: 'Nuevo rol del usuario (solo admin puede cambiar roles)',
    enumName: 'UserRole'
  })
  @IsOptional()
  @IsEnum(UserRole, { message: 'El rol debe ser USER o ADMIN' })
  role?: UserRole;
}

export class UpdateUserRoleDto {
  @ApiProperty({ 
    enum: UserRole, 
    example: UserRole.ADMIN,
    description: 'Nuevo rol a asignar al usuario',
    enumName: 'UserRole'
  })
  @IsEnum(UserRole, { message: 'El rol debe ser USER o ADMIN' })
  role: UserRole;
}

export class UpdateProfileDto {
  @ApiPropertyOptional({ 
    example: 'newemail@example.com',
    description: 'Nuevo email del usuario',
    format: 'email'
  })
  @IsOptional()
  @IsEmail({}, { message: 'Debe proporcionar un email válido' })
  @MaxLength(100, { message: 'El email no puede exceder 100 caracteres' })
  email?: string;

  @ApiPropertyOptional({ 
    example: 'NewPassword123',
    description: 'Nueva contraseña (mínimo 6 caracteres, debe contener al menos una letra y un número)',
    minLength: 6,
    maxLength: 50
  })
  @IsOptional()
  @IsString({ message: 'La contraseña debe ser una cadena de texto' })
  @MinLength(6, { message: 'La contraseña debe tener al menos 6 caracteres' })
  @MaxLength(50, { message: 'La contraseña no puede exceder 50 caracteres' })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]/, {
    message: 'La contraseña debe contener al menos una letra y un número'
  })
  password?: string;
}
