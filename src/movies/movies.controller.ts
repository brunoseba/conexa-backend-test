import { Controller, Get, Param, Post, Body, Delete, UseGuards, ParseUUIDPipe, Put, HttpStatus } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiResponse, ApiParam, ApiBody, ApiQuery } from '@nestjs/swagger';
import { MoviesService } from './movies.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';

@ApiTags('movies')
@Controller('movies')
export class MoviesController {
  constructor(private readonly movies: MoviesService) {}

  @Get()
  @ApiOperation({ 
    summary: 'Listar películas (Público)',
    description: `
Obtiene una lista paginada de películas de Star Wars.

### Características:
- **Acceso público**: No requiere autenticación
- **Paginación**: Soporte para page y limit
- **Cache**: Respuestas cacheadas para mejor performance
- **Filtros**: Búsqueda por título, director, etc.

### Ejemplos de uso:
- \`GET /movies\` - Primera página (10 películas)
- \`GET /movies?page=2&limit=20\` - Segunda página (20 películas)
- \`GET /movies?limit=5\` - Primera página (5 películas)
    `
  })
  @ApiQuery({ 
    name: 'page', 
    required: false, 
    type: Number, 
    description: 'Número de página (empezando en 1)', 
    example: 1,
    minimum: 1 
  })
  @ApiQuery({ 
    name: 'limit', 
    required: false, 
    type: Number, 
    description: 'Películas por página (máximo 100)', 
    example: 10,
    minimum: 1,
    maximum: 100 
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Lista de películas obtenida exitosamente',
    schema: {
      type: 'object',
      properties: {
        page: { type: 'number', example: 1 },
        limit: { type: 'number', example: 10 },
        total: { type: 'number', example: 50 },
        pages: { type: 'number', example: 5 },
        cache: { type: 'boolean', example: false },
        items: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' },
              title: { type: 'string', example: 'A New Hope' },
              episodeId: { type: 'number', example: 4 },
              director: { type: 'string', example: 'George Lucas' },
              producer: { type: 'string', example: 'Gary Kurtz, Rick McCallum' },
              releaseDate: { type: 'string', example: '1977-05-25' },
              swapiId: { type: 'string', example: '1' }
            }
          }
        }
      }
    }
  })
  list() {
    return this.movies.list(1, 10);
  }

  @Roles(UserRole.USER, UserRole.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Get(':id')
  @ApiOperation({ 
    summary: 'Obtener detalles de película (Autenticado)',
    description: `
Obtiene los detalles completos de una película específica de Star Wars.

### Requisitos:
- **Autenticación**: Requiere token JWT válido
- **Autorización**: Solo usuarios registrados (USER) y administradores (ADMIN)
- **UUID**: El ID debe ser un UUID válido

### Información adicional incluida:
- **Opening Crawl**: Texto completo de apertura
- **Cache Status**: Estado del cache
- **Timestamps**: Fechas de creación y actualización

### Ejemplo de uso:
\`GET /movies/:id\`
    `
  })
  @ApiParam({ name: 'id', description: 'ID de la película (UUID)', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Detalles de la película',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' },
        title: { type: 'string', example: 'A New Hope' },
        episodeId: { type: 'number', example: 4 },
        director: { type: 'string', example: 'George Lucas' },
        producer: { type: 'string', example: 'Gary Kurtz, Rick McCallum' },
        releaseDate: { type: 'string', example: '1977-05-25' },
        openingCrawl: { type: 'string', example: 'It is a period of civil war...' },
        swapiId: { type: 'string', example: '1' },
        cache: { type: 'boolean', example: true },
        createdAt: { type: 'string', format: 'date-time' },
        updatedAt: { type: 'string', format: 'date-time' }
      }
    }
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Película no encontrada' })
  @ApiResponse({ status: HttpStatus.UNAUTHORIZED, description: 'Token requerido' })
  get(@Param('id', new ParseUUIDPipe()) id: string) {
    return this.movies.get(id);
  }

  @Roles(UserRole.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Post()
  @ApiOperation({ 
    summary: 'Crear película (Solo Administradores)',
    description: `
Crea una nueva película en el sistema con validación automática de duplicados y títulos similares.

### Requisitos:
- **Autenticación**: Requiere token JWT válido
- **Autorización**: Solo administradores (ADMIN)
- **Validación**: Campos requeridos y formato correcto

### Validaciones Automáticas:
- **Título Duplicado**: Bloquea películas con títulos exactos
- **EpisodeId Único**: Previene conflictos en números de episodio
- **Títulos Similares**: Detecta variaciones con algoritmo de similitud (90%+ bloquea, 70-90% advertencia)

### Respuesta Enriquecida:
La respuesta incluye información de validación con advertencias y películas similares encontradas.

### Casos de Uso:
- **Remakes**: "Spider-Man" (2002) vs "The Amazing Spider-Man" (2012)
- **Ediciones Especiales**: "Star Wars: Special Edition"
- **Duplicados**: "A New Hope" vs "A New Hope"
- **Muy Similares**: "Star Wars: A New Hope" vs "A New Hope"
    `
  })
  @ApiBody({ 
    type: CreateMovieDto,
    description: 'Datos de la película a crear',
    examples: {
      'pelicula-basica': {
        summary: 'Película básica',
        description: 'Ejemplo de película con campos mínimos requeridos',
        value: {
          title: 'A New Hope',
          episodeId: 4,
          director: 'George Lucas',
          producer: 'Gary Kurtz',
          releaseDate: '1977-05-25',
          openingCrawl: 'Es un período de guerra civil. Las naves espaciales rebeldes...'
        }
      },
      'pelicula-completa': {
        summary: 'Película completa',
        description: 'Ejemplo de película con todos los campos',
        value: {
          title: 'Star Wars: Special Edition',
          episodeId: 6,
          director: 'George Lucas',
          producer: 'Gary Kurtz, Rick McCallum',
          releaseDate: '1997-01-31',
          openingCrawl: 'Es un período de guerra civil. Las naves espaciales rebeldes, atacando desde una base oculta, han logrado su primera victoria contra el malvado Imperio Galáctico.'
        }
      },
      'pelicula-solo-titulo': {
        summary: 'Solo título',
        description: 'Ejemplo mínimo con solo el título requerido',
        value: {
          title: 'Nueva Película'
        }
      }
    }
  })
  @ApiResponse({ 
    status: HttpStatus.CREATED, 
    description: 'Movie created successfully with validation information',
    schema: {
      type: 'object',
      properties: {
        id: { type: 'string', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' },
        title: { type: 'string', example: 'Star Wars: Special Edition' },
        episodeId: { type: 'number', example: 6 },
        director: { type: 'string', example: 'George Lucas' },
        producer: { type: 'string', example: 'Gary Kurtz, Rick McCallum' },
        releaseDate: { type: 'string', example: '1997-01-31' },
        openingCrawl: { type: 'string', example: 'Es un período de guerra civil. Las naves espaciales rebeldes...' },
        createdAt: { type: 'string', format: 'date-time', example: '2024-01-15T10:30:00.000Z' },
        updatedAt: { type: 'string', format: 'date-time', example: '2024-01-15T10:30:00.000Z' },
        validationInfo: {
          type: 'object',
          description: 'Validation information with warnings and similar movies',
          properties: {
            warnings: { 
              type: 'array', 
              items: { type: 'string' },
              example: ['Moderately similar titles found: A New Hope'],
              description: 'Warnings about similar titles found'
            },
            similarMovies: {
              type: 'array',
              description: 'List of similar movies found during validation',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string', example: 'b2c3d4e5-f6g7-8901-bcde-f23456789012' },
                  title: { type: 'string', example: 'A New Hope' },
                  episodeId: { type: 'number', example: 4 },
                  director: { type: 'string', example: 'George Lucas' },
                  releaseDate: { type: 'string', example: '1977-05-25' }
                }
              }
            }
          }
        }
      }
    }
  })
  @ApiResponse({ 
    status: HttpStatus.CONFLICT, 
    description: 'Validation conflict - Duplicate movie or very similar title',
    schema: {
      type: 'object',
      properties: {
        message: { 
          type: 'string', 
          example: 'A movie with the title "A New Hope" already exists (ID: b2c3d4e5-f6g7-8901-bcde-f23456789012)',
          description: 'Descriptive error message'
        },
        error: { 
          type: 'string', 
          example: 'Movie Already Exists',
          description: 'Specific error type'
        },
        statusCode: { 
          type: 'number', 
          example: 409,
          description: 'HTTP status code'
        },
        details: {
          type: 'object',
          description: 'Additional error details',
          properties: {
            title: { 
              type: 'string', 
              example: 'A New Hope',
              description: 'Title that caused the conflict'
            },
            existingMovieId: { 
              type: 'string', 
              example: 'b2c3d4e5-f6g7-8901-bcde-f23456789012',
              description: 'ID of the existing movie'
            },
            suggestion: { 
              type: 'string', 
              example: 'Verify if it is the same movie or use a different title',
              description: 'Suggestion to resolve the conflict'
            }
          }
        }
      }
    }
  })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Admin only' })
  @ApiResponse({ 
    status: HttpStatus.BAD_REQUEST, 
    description: 'Invalid data - Validation errors',
    schema: {
      type: 'object',
      properties: {
        message: { 
          type: 'array',
          items: { type: 'string' },
          example: [
            'Title cannot be empty',
            'Release date must be in YYYY-MM-DD format and be a valid date',
            'Episode ID must be greater than 0'
          ],
          description: 'List of validation errors'
        },
        error: { 
          type: 'string', 
          example: 'Bad Request',
          description: 'Error type'
        },
        statusCode: { 
          type: 'number', 
          example: 400,
          description: 'HTTP status code'
        }
      }
    }
  })
  create(@Body() dto: CreateMovieDto) {
    return this.movies.create(dto);
  }

  @Roles(UserRole.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Put(':id')
  @ApiOperation({ 
    summary: 'Actualizar película (Solo Administradores)',
    description: `
Actualiza los datos de una película existente en el sistema.

### Requisitos:
- **Autenticación**: Requiere token JWT válido
- **Autorización**: Solo administradores (ADMIN)
- **UUID**: El ID debe ser un UUID válido
- **Validación**: Campos requeridos y formato correcto

### Características:
- **Actualización Parcial**: Solo se actualizan los campos enviados
- **Validación**: Mismas validaciones que en creación
- **Cache**: Se invalida automáticamente el cache
- **Auditoría**: Se actualiza el timestamp de modificación

### Ejemplo de uso:
\`PUT /movies/:id\`
    `
  })
  @ApiParam({ name: 'id', description: 'ID de la película (UUID)', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  @ApiBody({ type: UpdateMovieDto })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Película actualizada exitosamente'
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Película no encontrada' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Solo administradores' })
  update(@Param('id', new ParseUUIDPipe()) id: string, @Body() dto: UpdateMovieDto) {
    return this.movies.update(id, dto);
  }

  @Roles(UserRole.ADMIN)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @ApiBearerAuth('JWT-auth')
  @Delete(':id')
  @ApiOperation({ 
    summary: 'Eliminar película (Solo Administradores)',
    description: `
Elimina una película del sistema de forma permanente.

### Requisitos:
- **Autenticación**: Requiere token JWT válido
- **Autorización**: Solo administradores (ADMIN)
- **UUID**: El ID debe ser un UUID válido

### Características:
- **Eliminación Permanente**: No se puede deshacer
- **Cache**: Se invalida automáticamente el cache
- **Respuesta**: Confirma la eliminación con \`{ deleted: true }\`
- **Validación**: Verifica que la película existe antes de eliminar

### Ejemplo de uso:
\`DELETE /movies/:id\`

### Respuesta exitosa:
\`\`\`json
{
  "deleted": true
}
\`\`\`
    `
  })
  @ApiParam({ name: 'id', description: 'ID de la película (UUID)', example: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890' })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Película eliminada exitosamente',
    schema: {
      type: 'object',
      properties: {
        deleted: { type: 'boolean', example: true }
      }
    }
  })
  @ApiResponse({ status: HttpStatus.NOT_FOUND, description: 'Película no encontrada' })
  @ApiResponse({ status: HttpStatus.FORBIDDEN, description: 'Solo administradores' })
  async remove(@Param('id', new ParseUUIDPipe()) id: string) {
    await this.movies.remove(id);
    return { deleted: true };
  }

  @Get('debug/cache-status')
  @ApiOperation({ 
    summary: 'Estado del caché (Debug)',
    description: 'Endpoint de debug para verificar el estado del caché'
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Información del estado del caché',
    schema: {
      type: 'object',
      properties: {
        message: { type: 'string', example: 'Cache status information' },
        timestamp: { type: 'string', example: '2024-01-01T12:00:00.000Z' },
        note: { type: 'string', example: 'Check server logs for detailed cache operations' }
      }
    }
  })
  async getCacheStatus() {
    return {
      message: 'Cache status information',
      timestamp: new Date().toISOString(),
      note: 'Check server logs for detailed cache operations'
    };
  }

  @Get('debug/cache-ttl')
  @ApiOperation({ 
    summary: 'TTL del caché (Debug)',
    description: 'Endpoint de debug para verificar los TTLs del caché'
  })
  @ApiResponse({ 
    status: HttpStatus.OK, 
    description: 'Información de TTLs del caché'
  })
  async getCacheTTL() {
    return this.movies.getCacheTTLInfo();
  }
}