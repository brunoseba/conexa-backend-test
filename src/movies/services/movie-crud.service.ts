import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Movie } from '../entities/movie.entity';
import { MovieCreateData, MovieUpdateData } from '../interfaces/movie.interface';
import { PaginatedResponse } from '../../common/interfaces/api.interface';
import { MovieCacheService } from './movie-cache.service';
import { 
  MovieAlreadyExistsException, 
  EpisodeIdAlreadyExistsException,
  SimilarMovieExistsException 
} from '../exceptions/movie.exceptions';

@Injectable()
export class MovieCrudService {
  private readonly logger = new Logger(MovieCrudService.name);

  constructor(
    @InjectRepository(Movie) private readonly repo: Repository<Movie>,
    private readonly cacheService: MovieCacheService
  ) {}

  async listPaginated(page = 1, limit = 10): Promise<PaginatedResponse<Movie>> {
    const [items, total] = await this.repo.findAndCount({
      order: { createdAt: 'DESC' },
      take: limit,
      skip: (page - 1) * limit,
    });

    return {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      items,
    };
  }

  async listAll(): Promise<Movie[]> {
    return this.repo.find({ order: { createdAt: 'DESC' } });
  }

  async findById(id: string): Promise<Movie | null> {
    return this.repo.findOne({ where: { id } });
  }

  async findBySwapiId(swapiId: string): Promise<Movie | null> {
    return this.repo.findOne({ where: { swapiId } });
  }

  async findByTitle(title: string): Promise<Movie | null> {
    return this.repo.findOne({ 
      where: { title: title.trim() },
      select: ['id', 'title', 'episodeId', 'director', 'releaseDate']
    });
  }

  async findByEpisodeId(episodeId: number): Promise<Movie | null> {
    return this.repo.findOne({ 
      where: { episodeId },
      select: ['id', 'title', 'episodeId', 'director', 'releaseDate']
    });
  }

  async findSimilarTitles(title: string, threshold: number = 0.8): Promise<Movie[]> {
    const normalizedTitle = title.trim().toLowerCase();
    
    const movies = await this.repo
      .createQueryBuilder('movie')
      .select(['movie.id', 'movie.title', 'movie.episodeId', 'movie.director', 'movie.releaseDate'])
      .where('LOWER(movie.title) LIKE :pattern1', { pattern1: `%${normalizedTitle}%` })
      .orWhere('LOWER(movie.title) LIKE :pattern2', { pattern2: `%${normalizedTitle.split(' ')[0]}%` })
      .getMany();

    return movies.filter(movie => {
      const similarity = this.calculateSimilarity(normalizedTitle, movie.title.toLowerCase());
      return similarity >= threshold;
    });
  }

  private calculateSimilarity(str1: string, str2: string): number {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const distance = this.levenshteinDistance(longer, shorter);
    return (longer.length - distance) / longer.length;
  }

  private levenshteinDistance(str1: string, str2: string): number {
    const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
    
    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;
    
    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,
          matrix[j - 1][i] + 1,
          matrix[j - 1][i - 1] + indicator
        );
      }
    }
    
    return matrix[str2.length][str1.length];
  }

  async create(data: MovieCreateData): Promise<Movie & { validationInfo?: any }> {
    this.logger.log(`Creating movie: ${data.title}`, { title: data.title, episodeId: data.episodeId });
    
    const validationResult = await this.validateMovieCreation(data);
    
    if (!validationResult.canCreate) {
      if (validationResult.conflicts.exactTitle) {
        this.logger.warn(`Movie with exact title already exists`, { 
          title: data.title, 
          existingId: validationResult.conflicts.exactTitle.id 
        });
        throw new MovieAlreadyExistsException(data.title, validationResult.conflicts.exactTitle.id);
      }
      
      if (validationResult.conflicts.episodeId) {
        this.logger.warn(`Movie with episodeId already exists`, { 
          episodeId: data.episodeId!, 
          existingId: validationResult.conflicts.episodeId.id 
        });
        throw new EpisodeIdAlreadyExistsException(data.episodeId!, validationResult.conflicts.episodeId.id);
      }
    }

    if (validationResult.conflicts.similarTitles) {
      const verySimilar = validationResult.conflicts.similarTitles.filter(movie => {
        const similarity = this.calculateSimilarity(data.title.toLowerCase(), movie.title.toLowerCase());
        return similarity >= 0.9;
      });
      
      if (verySimilar.length > 0) {
        this.logger.warn(`Very similar titles found`, { 
          title: data.title, 
          similar: verySimilar.map(m => m.title) 
        });
        throw new SimilarMovieExistsException(data.title, verySimilar.map(m => m.title));
      }
    }

    const movie = this.repo.create(data);
    const savedMovie = await this.repo.save(movie);
    
    this.logger.log(`Movie created successfully`, { 
      id: savedMovie.id, 
      title: savedMovie.title 
    });
    
    return {
      ...savedMovie,
      validationInfo: {
        warnings: validationResult.warnings,
        similarMovies: validationResult.conflicts.similarTitles || []
      }
    };
  }

  async update(id: string, data: MovieUpdateData): Promise<Movie> {
    const movie = await this.findById(id);
    if (!movie) {
      throw new Error(`Movie with id ${id} not found`);
    }
    
    Object.assign(movie, data);
    return this.repo.save(movie);
  }

  async delete(id: string): Promise<boolean> {
    const movie = await this.findById(id);
    if (!movie) {
      throw new Error(`Movie with id ${id} not found`);
    }
    
    await this.repo.remove(movie);
    
    await this.cacheService.invalidateMovieCache(id);
    this.logger.log(`Movie deleted and cache invalidated for ID: ${id}`);
    
    return true;
  }

  async upsertBySwapiId(swapiId: string, data: MovieCreateData): Promise<Movie> {
    const result = await this.repo.upsert({ swapiId, ...data }, ['swapiId']);
    const movie = result.generatedMaps[0] as Movie;
    
    await this.cacheService.invalidateMovieCache();
    this.logger.log(`Movie upserted from SWAPI and cache invalidated for swapiId: ${swapiId}`);
    
    return movie;
  }

  async existsAny(): Promise<boolean> {
    const count = await this.repo.count();
    return count > 0;
  }

  async count(): Promise<number> {
    return this.repo.count();
  }

  async validateMovieCreation(data: MovieCreateData): Promise<{
    canCreate: boolean;
    conflicts: {
      exactTitle?: Movie;
      episodeId?: Movie;
      similarTitles?: Movie[];
    };
    warnings: string[];
  }> {
    const conflicts: any = {};
    const warnings: string[] = [];

    const existingByTitle = await this.findByTitle(data.title);
    if (existingByTitle) {
      conflicts.exactTitle = existingByTitle;
    }

    if (data.episodeId) {
      const existingByEpisode = await this.findByEpisodeId(data.episodeId);
      if (existingByEpisode) {
        conflicts.episodeId = existingByEpisode;
      }
    }

    const similarMovies = await this.findSimilarTitles(data.title, 0.7);
    if (similarMovies.length > 0) {
      conflicts.similarTitles = similarMovies;
      
      const verySimilar = similarMovies.filter(movie => {
        const similarity = this.calculateSimilarity(data.title.toLowerCase(), movie.title.toLowerCase());
        return similarity >= 0.9;
      });
      
      if (verySimilar.length > 0) {
        warnings.push(`Very similar titles found: ${verySimilar.map(m => m.title).join(', ')}`);
      } else {
        warnings.push(`Moderately similar titles found: ${similarMovies.map(m => m.title).join(', ')}`);
      }
    }

    const canCreate = !conflicts.exactTitle && !conflicts.episodeId;

    return {
      canCreate,
      conflicts,
      warnings
    };
  }
}
