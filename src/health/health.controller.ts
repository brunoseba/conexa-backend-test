import { Controller, Get, HttpStatus } from '@nestjs/common';
import { HealthCheck, HealthCheckService, TypeOrmHealthIndicator } from '@nestjs/terminus';
import { SkipThrottle } from '@nestjs/throttler';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private db: TypeOrmHealthIndicator,
  ) {}

  @SkipThrottle()
  @Get()
  @HealthCheck()
  @ApiOperation({ 
    summary: 'Health Check',
    description: 'Verifica el estado de salud de la aplicación y sus dependencias'
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Aplicación funcionando correctamente',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'ok' },
        info: {
          type: 'object',
          properties: {
            database: {
              type: 'object',
              properties: {
                status: { type: 'string', example: 'up' }
              }
            }
          }
        },
        error: { type: 'object', example: {} },
        details: {
          type: 'object',
          properties: {
            database: {
              type: 'object',
              properties: {
                status: { type: 'string', example: 'up' }
              }
            }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: HttpStatus.SERVICE_UNAVAILABLE, 
    description: 'Uno o más servicios no están disponibles'
  })
  check() {
    return this.health.check([
      () => this.db.pingCheck('database'),
    ]);
  }
}