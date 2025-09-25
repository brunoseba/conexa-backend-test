import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsInt, Min, Max, Matches, MaxLength } from 'class-validator';
import { Type } from 'class-transformer';

export class MovieFilterDto {
  @ApiPropertyOptional({ 
    example: 'A New Hope',
    description: 'Filtrar por título de película',
    maxLength: 200
  })
  @IsOptional()
  @IsString({ message: 'El título debe ser una cadena de texto' })
  @MaxLength(200, { message: 'El título no puede exceder 200 caracteres' })
  title?: string;

  @ApiPropertyOptional({ 
    example: 'George Lucas',
    description: 'Filtrar por director',
    maxLength: 100
  })
  @IsOptional()
  @IsString({ message: 'El director debe ser una cadena de texto' })
  @MaxLength(100, { message: 'El nombre del director no puede exceder 100 caracteres' })
  director?: string;

  @ApiPropertyOptional({ 
    example: 1977,
    description: 'Filtrar por año de estreno',
    minimum: 1900,
    maximum: 2030
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'El año debe ser un número entero' })
  @Min(1900, { message: 'El año debe ser mayor a 1900' })
  @Max(2030, { message: 'El año no puede exceder 2030' })
  year?: number;

  @ApiPropertyOptional({ 
    example: '1977-05-25',
    description: 'Filtrar por fecha de estreno (formato YYYY-MM-DD)',
    pattern: '^\\d{4}-\\d{2}-\\d{2}$'
  })
  @IsOptional()
  @IsString({ message: 'La fecha debe ser una cadena de texto' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { 
    message: 'La fecha debe estar en formato YYYY-MM-DD' 
  })
  releaseDate?: string;
}
