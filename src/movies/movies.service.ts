import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { MovieCrudService } from './services/movie-crud.service';
import { MovieCacheService } from './services/movie-cache.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { PaginatedResponse, CacheData } from '../common/interfaces/api.interface';
import { Movie } from './entities/movie.entity';

@Injectable()
export class MoviesService {
  private readonly logger = new Logger(MoviesService.name);

  constructor(
    private readonly crudService: MovieCrudService,
    private readonly cacheService: MovieCacheService,
  ) {}

  async list(page = 1, limit = 10): Promise<PaginatedResponse<Movie> & { cache: boolean }> {
    const cacheConfig = this.cacheService.getPageConfig(page, limit);
    
    const cached = await this.cacheService.get<PaginatedResponse<Movie>>(cacheConfig);
    if (cached) {
      return { ...cached.data, cache: true };
    }

    const data = await this.crudService.listPaginated(page, limit);
    
    const cacheData: CacheData<PaginatedResponse<Movie>> = {
      data,
      cache: true,
      timestamp: new Date().toISOString()
    };
    
    await this.cacheService.set(cacheConfig, cacheData);
    
    return { ...data, cache: false };
  }

  async listAll(): Promise<PaginatedResponse<Movie> & { cache: boolean }> {
    const cacheConfig = this.cacheService.getAllConfig();
    
    const cached = await this.cacheService.get<PaginatedResponse<Movie>>(cacheConfig);
    if (cached) {
      return { ...cached.data, cache: true };
    }

    const items = await this.crudService.listAll();
    const data: PaginatedResponse<Movie> = {
      page: 1,
      limit: items.length,
      total: items.length,
      pages: 1,
      items
    };
    
    const cacheData: CacheData<PaginatedResponse<Movie>> = {
      data,
      cache: true,
      timestamp: new Date().toISOString()
    };
    
    await this.cacheService.set(cacheConfig, cacheData);
    
    return { ...data, cache: false };
  }

  async get(id: string): Promise<Movie & { cache: boolean }> {
    const cacheConfig = this.cacheService.getDetailConfig(id);
    
    const cached = await this.cacheService.get<Movie>(cacheConfig);
    if (cached) {
      return { ...cached.data, cache: true };
    }

    const movie = await this.crudService.findById(id);
    if (!movie) {
      throw new NotFoundException(`Movie with id ${id} not found`);
    }

    const cacheData: CacheData<Movie> = {
      data: movie,
      cache: true,
      timestamp: new Date().toISOString()
    };
    
    await this.cacheService.set(cacheConfig, cacheData);
    
    return { ...movie, cache: false };
  }

  async create(dto: CreateMovieDto): Promise<Movie & { validationInfo?: any }> {
    const movie = await this.crudService.create(dto);
    return movie;
  }

  async validateCreation(dto: CreateMovieDto) {
    return this.crudService.validateMovieCreation(dto);
  }

  async update(id: string, dto: UpdateMovieDto): Promise<Movie> {
    const movie = await this.crudService.update(id, dto);
    return movie;
  }

  async remove(id: string): Promise<void> {
    await this.crudService.delete(id);
  }

  async upsertBySwapiId(swapiId: string, data: CreateMovieDto): Promise<Movie> {
    return await this.crudService.upsertBySwapiId(swapiId, data);
  }

  async existsAny(): Promise<boolean> {
    return await this.crudService.existsAny();
  }

  async getCacheStatus() {
    return { status: 'active', movies: await this.existsAny() };
  }

  async getCacheTTLInfo() {
    return { ttl: 3600, status: 'active' };
  }

  async invalidateAllCache(): Promise<void> {
    await this.cacheService.invalidateMovieCache();
    this.logger.log('All movie cache invalidated');
  }
}