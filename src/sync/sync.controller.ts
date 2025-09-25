import { Controller, Post, UseGuards, HttpStatus } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SyncService, SyncResult } from './sync.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';

@ApiTags('admin')
@ApiBearerAuth('JWT-auth')
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('admin')
export class SyncController {
  constructor(private readonly sync: SyncService) {}

  @Roles(UserRole.ADMIN)
  @Post('sync-swapi')
  @ApiOperation({ 
    summary: 'Sincronizar con SWAPI (Solo Admin)',
    description: 'Ejecuta la sincronización manual con la API de Star Wars'
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Sincronización completada exitosamente',
    schema: {
      type: 'object',
      properties: {
        synced: { type: 'number', example: 6, description: 'Películas sincronizadas' },
        total: { type: 'number', example: 6, description: 'Total de películas encontradas' },
        errors: { type: 'number', example: 0, description: 'Errors during synchronization' },
        duration: { type: 'number', example: 1500, description: 'Duración en milisegundos' }
      }
    }
  })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Solo administradores' })
  @ApiResponse({ status: HttpStatus.SERVICE_UNAVAILABLE, description: 'SWAPI no disponible' })
  @ApiResponse({ status: HttpStatus.INTERNAL_SERVER_ERROR, description: 'Synchronization error' })
  syncNow(): Promise<SyncResult> {
    return this.sync.syncNow();
  }
}