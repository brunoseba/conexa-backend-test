import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, MinLength, MaxLength, Min, Max, IsDateString } from 'class-validator';
import { IsValidDateFormat, IsNonEmptyString } from './validators/movie.validators';

export class CreateMovieDto {
  @ApiProperty({ 
    example: 'A New Hope',
    description: 'Título de la película (no puede estar vacío)',
    minLength: 1,
    maxLength: 200
  })
  @IsString({ message: 'Title must be a string' })
  @IsNonEmptyString({ message: 'Title cannot be empty' })
  @MinLength(1, { message: 'Title must have at least 1 character' })
  @MaxLength(200, { message: 'Title cannot exceed 200 characters' })
  title: string;

  @ApiPropertyOptional({ 
    example: 4,
    description: 'Número de episodio en la saga (debe ser mayor a 0)',
    minimum: 1,
    maximum: 100
  })
  @IsOptional()
  @IsInt({ message: 'Episode ID must be an integer' })
  @Min(1, { message: 'Episode ID must be greater than 0' })
  @Max(100, { message: 'Episode ID cannot exceed 100' })
  episodeId?: number;

  @ApiPropertyOptional({ 
    example: 'George Lucas',
    description: 'Director de la película',
    maxLength: 100
  })
  @IsOptional()
  @IsString({ message: 'Director must be a string' })
  @MaxLength(100, { message: 'Director name cannot exceed 100 characters' })
  director?: string;

  @ApiPropertyOptional({ 
    example: 'Gary Kurtz, Rick McCallum',
    description: 'Productor(es) de la película',
    maxLength: 200
  })
  @IsOptional()
  @IsString({ message: 'Producer must be a string' })
  @MaxLength(200, { message: 'Producer name cannot exceed 200 characters' })
  producer?: string;

  @ApiPropertyOptional({ 
    example: '1977-05-25', 
    description: 'Fecha de estreno en formato YYYY-MM-DD (debe ser una fecha válida)',
    pattern: '^\\d{4}-\\d{2}-\\d{2}$'
  })
  @IsOptional()
  @IsDateString({}, { message: 'Release date must be in YYYY-MM-DD format' })
  @IsValidDateFormat({ message: 'Release date must be in YYYY-MM-DD format and be a valid date' })
  releaseDate?: string;

  @ApiPropertyOptional({ 
    example: 'It is a period of civil war. Rebel spaceships...',
    description: 'Texto de apertura de la película',
    maxLength: 1000
  })
  @IsOptional()
  @IsString({ message: 'Opening crawl must be a string' })
  @MaxLength(1000, { message: 'Opening crawl cannot exceed 1000 characters' })
  openingCrawl?: string;
}