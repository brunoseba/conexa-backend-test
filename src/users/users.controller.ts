import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, ParseUUIDPipe, HttpStatus } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/user.decorator';
import { UserRole } from '../common/enums/user-role.enum';
import type { AuthenticatedUser } from '../common/interfaces/api.interface';
import { CreateUserByAdminDto, UpdateUserDto, UpdateUserRoleDto, UpdateProfileDto } from './dto/user-management.dto';

@ApiTags('users')
@ApiBearerAuth('JWT-auth')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get()
  @ApiOperation({ 
    summary: 'Listar todos los usuarios (Solo Administradores)',
    description: `
Obtiene la lista completa de usuarios registrados en el sistema.

### Requisitos:
- **Autenticación**: Requiere token JWT válido
- **Autorización**: Solo administradores (ADMIN)

### Características:
- **Lista completa**: Todos los usuarios del sistema
- **Información segura**: Excluye contraseñas y datos sensibles
- **Roles incluidos**: Muestra el rol de cada usuario
- **Timestamps**: Fechas de creación y actualización

### Ejemplo de uso:
\`GET /users\`
    `
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Lista de usuarios obtenida exitosamente',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' },
          email: { type: 'string', example: 'user@example.com' },
          role: { type: 'string', enum: ['ADMIN', 'USER'] },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' }
        }
      }
    }
  })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Token inválido' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Solo administradores' })
  async getAllUsers() {
    return this.usersService.findAll();
  }

  @UseGuards(JwtAuthGuard)
  @Get('profile/me')
  @ApiOperation({ 
    summary: 'Obtener mi perfil (Autenticado)',
    description: `
Obtiene el perfil del usuario autenticado actual.

### Requisitos:
- **Autenticación**: Requiere token JWT válido
- **Autorización**: Solo el propio usuario

### Características:
- **Información segura**: Excluye contraseñas y datos sensibles
- **Datos personales**: Email y timestamps únicamente
- **Sin ID/Rol**: No expone información administrativa
- **Privacidad**: Solo datos necesarios para el perfil

### Ejemplo de uso:
\`GET /users/profile/me\`
    `
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Profile obtained successfully',
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', example: 'user@example.com' },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' }
      }
    }
  })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Token inválido' })
  async getMyProfile(@CurrentUser() user: AuthenticatedUser) {
    return this.usersService.findProfileById(user.userId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get(':id')
  @ApiOperation({ 
    summary: 'Obtener usuario por ID (Solo Administradores)',
    description: `
Obtiene los detalles de un usuario específico por su ID.

### Requisitos:
- **Autenticación**: Requiere token JWT válido
- **Autorización**: Solo administradores (ADMIN)
- **UUID**: El ID debe ser un UUID válido

### Características:
- **Información completa**: Todos los datos del usuario
- **Información segura**: Excluye contraseñas
- **Rol incluido**: Muestra el rol del usuario
- **Timestamps**: Fechas de creación y actualización

### Ejemplo de uso:
\`GET /users/:id\`
    `
  })
  @ApiParam({ name: 'id', description: 'ID del usuario (UUID)', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'User found',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' },
        email: { type: 'string', example: 'user@example.com' },
        role: { type: 'string', enum: ['ADMIN', 'USER'] },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' }
      }
    }
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'User not found' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Solo administradores' })
  async getUserById(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.usersService.findById(id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post()
  @ApiOperation({ 
    summary: 'Crear usuario (Solo Administradores)',
    description: `
Crea un nuevo usuario en el sistema con rol especificado.

### Requisitos:
- **Autenticación**: Requiere token JWT válido
- **Autorización**: Solo administradores (ADMIN)
- **Validación**: Email único y contraseña válida

### Características:
- **Rol personalizable**: Puede asignar USER o ADMIN
- **Email único**: Previene duplicados
- **Contraseña segura**: Se hashea automáticamente
- **Respuesta completa**: Retorna datos del usuario creado

### Ejemplo de uso:
\`POST /users\`
    `
  })
  @ApiBody({ type: CreateUserByAdminDto })
  @ApiResponse({ 
    status: HttpStatus.CREATED, 
    description: 'User created successfully'
  })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Email ya existe' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Solo administradores' })
  async createUser(@Body() createUserDto: CreateUserByAdminDto) {
    return this.usersService.createByAdmin(createUserDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Put(':id')
  @ApiOperation({ 
    summary: 'Actualizar usuario (Solo Administradores)',
    description: `
Actualiza los datos de un usuario existente en el sistema.

### Requisitos:
- **Autenticación**: Requiere token JWT válido
- **Autorización**: Solo administradores (ADMIN)
- **UUID**: El ID debe ser un UUID válido
- **Validación**: Campos opcionales pero válidos

### Características:
- **Actualización parcial**: Solo se actualizan los campos enviados
- **Email único**: Previene duplicados si se cambia
- **Contraseña segura**: Se hashea automáticamente si se cambia
- **Rol modificable**: Puede cambiar el rol del usuario
- **Respuesta segura**: Excluye contraseñas de la respuesta

### Ejemplo de uso:
\`PUT /users/:id\`
    `
  })
  @ApiParam({ name: 'id', description: 'ID del usuario (UUID)', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  @ApiBody({ type: UpdateUserDto })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'User updated successfully',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' },
        email: { type: 'string', example: 'user@example.com' },
        role: { type: 'string', enum: ['ADMIN', 'USER'] },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' }
      }
    }
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'User not found' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Email ya existe' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Solo administradores' })
  async updateUser(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() updateUserDto: UpdateUserDto
  ) {
    return this.usersService.updateByAdminAndReturn(id, updateUserDto);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Delete(':id')
  @ApiOperation({ 
    summary: 'Eliminar usuario (Solo Administradores)',
    description: `
Elimina un usuario del sistema de forma permanente.

### Requisitos:
- **Autenticación**: Requiere token JWT válido
- **Autorización**: Solo administradores (ADMIN)
- **UUID**: El ID debe ser un UUID válido

### Características:
- **Eliminación permanente**: No se puede deshacer
- **Validación**: Verifica que el usuario existe antes de eliminar
- **Respuesta**: Confirma la eliminación con \`{ deleted: true }\`
- **Seguridad**: Solo administradores pueden eliminar usuarios

### Ejemplo de uso:
\`DELETE /users/:id\`

### Respuesta exitosa:
\`\`\`json
{
  "deleted": true
}
\`\`\`
    `
  })
  @ApiParam({ name: 'id', description: 'ID del usuario (UUID)', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'User deleted successfully',
    schema: {
      type: 'object',
      properties: {
        deleted: { type: 'boolean', example: true }
      }
    }
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'User not found' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Solo administradores' })
  async deleteUser(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.usersService.deleteByAdmin(id);
  }

  @UseGuards(JwtAuthGuard)
  @Put('profile/me')
  @ApiOperation({ 
    summary: 'Actualizar mi perfil (Autenticado)',
    description: `
Permite al usuario actualizar su propio perfil (email y contraseña).

### Requisitos:
- **Autenticación**: Requiere token JWT válido
- **Autorización**: Solo el propio usuario

### Características:
- **Actualización personal**: Solo puede modificar sus propios datos
- **Campos permitidos**: Email y contraseña únicamente
- **Sin rol**: No puede cambiar su rol (solo administradores)
- **Email único**: Previene duplicados si se cambia
- **Contraseña segura**: Se hashea automáticamente
- **Respuesta segura**: Excluye contraseñas de la respuesta

### Ejemplo de uso:
\`PUT /users/profile/me\`
    `
  })
  @ApiBody({ type: UpdateProfileDto })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Profile updated successfully',
    schema: {
      type: 'object',
      properties: {
        email: { type: 'string', example: 'user@example.com' },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' }
      }
    }
  })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Token inválido' })
  @ApiResponse({ status: HttpStatus.CONFLICT, description: 'Email ya existe' })
  async updateMyProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body() updateProfileDto: UpdateProfileDto
  ) {
    return this.usersService.updateProfileAndReturn(user.userId, updateProfileDto);
  }
}
