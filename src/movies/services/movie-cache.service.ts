import { Injectable, Inject, Logger } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';
import { CacheType } from '../../common/enums/api.enum';
import { CacheData, CacheConfig, PaginatedResponse } from '../../common/interfaces/api.interface';
import { CACHE_CONFIG } from '../../common/constants/app.constants';
import { Movie } from '../entities/movie.entity';

@Injectable()
export class MovieCacheService {
  private readonly logger = new Logger(MovieCacheService.name);
  private readonly PAGE_TTL = CACHE_CONFIG.PAGE_TTL;
  private readonly DETAIL_TTL = CACHE_CONFIG.DETAIL_TTL;
  private readonly ALL_TTL = CACHE_CONFIG.ALL_TTL;

  constructor(@Inject(CACHE_MANAGER) private readonly cache: Cache) {}

  private pageKey(page: number, limit: number): string {
    return `movie_page_${page}_${limit}`;
  }

  private detailKey(id: string): string {
    return `movie_detail_${id}`;
  }

  private allKey(): string {
    return 'movies_all';
  }

  async get<T>(config: CacheConfig): Promise<CacheData<T> | null> {
    const cached = await this.cache.get<T>(config.key);
    if (cached) {
      this.logger.debug(`Cache hit -> ${config.key} (TTL remaining: ${config.ttl}ms = ${Math.round(config.ttl / 1000 / 60)}min)`);
      return {
        data: cached,
        cache: true,
        timestamp: new Date().toISOString()
      };
    }
    this.logger.debug(`Cache miss -> ${config.key}`);
    return null;
  }

  async set<T>(config: CacheConfig, data: T): Promise<void> {
    await this.cache.set(config.key, data, config.ttl);
    this.logger.debug(`Cache set -> ${config.key} (TTL: ${config.ttl}ms = ${Math.round(config.ttl / 1000 / 60)}min)`);
  }

  async delete(key: string): Promise<void> {
    await this.cache.del(key);
    this.logger.debug(`Cache deleted -> ${key}`);
  }

  getPageConfig(page: number, limit: number): CacheConfig {
    return {
      key: this.pageKey(page, limit),
      ttl: this.PAGE_TTL,
      type: CacheType.PAGE
    };
  }

  getDetailConfig(id: string): CacheConfig {
    return {
      key: this.detailKey(id),
      ttl: this.DETAIL_TTL,
      type: CacheType.DETAIL
    };
  }

  getAllConfig(): CacheConfig {
    return {
      key: this.allKey(),
      ttl: this.ALL_TTL,
      type: CacheType.ALL
    };
  }

  async invalidateMovieDetail(movieId: string): Promise<void> {
    await this.delete(this.detailKey(movieId));
    this.logger.debug(`Movie detail cache invalidated for ID: ${movieId}`);
  }

  async invalidateMovieCache(movieId?: string): Promise<void> {
    const keysToDelete = [
      this.pageKey(1, 10), // Primera página más consultada
      this.allKey()
    ];

    if (movieId) {
      keysToDelete.push(this.detailKey(movieId));
    }

    await Promise.all(keysToDelete.map(key => this.delete(key)));
    this.logger.debug('Movie cache invalidated');
  }

  async testTTL(): Promise<{ key: string; ttl: number; description: string }[]> {
    return [
      {
        key: 'test_page',
        ttl: this.PAGE_TTL,
        description: `Page cache TTL: ${this.PAGE_TTL}ms (${Math.round(this.PAGE_TTL / 1000 / 60)} minutes)`
      },
      {
        key: 'test_detail',
        ttl: this.DETAIL_TTL,
        description: `Detail cache TTL: ${this.DETAIL_TTL}ms (${Math.round(this.DETAIL_TTL / 1000 / 60)} minutes)`
      },
      {
        key: 'test_all',
        ttl: this.ALL_TTL,
        description: `All cache TTL: ${this.ALL_TTL}ms (${Math.round(this.ALL_TTL / 1000 / 60)} minutes)`
      }
    ];
  }
  
  async updateListingsAfterModification(movieId: string, updatedMovie: Movie): Promise<void> {
    const firstPageKey = this.pageKey(1, 10);
    const cachedPage = await this.cache.get<PaginatedResponse<Movie>>(firstPageKey);

    if (cachedPage && cachedPage.items) {
      const updatedItems = cachedPage.items.map((item: Movie) =>
        item.id === movieId ? { ...item, ...updatedMovie } : item
      );

      const updatedPage = {
        ...cachedPage,
        items: updatedItems
      };

      await this.set(this.getPageConfig(1, 10), updatedPage);
      this.logger.debug(`Updated first page cache with modified movie: ${movieId}`);
    }
    const allKey = this.allKey();
    const cachedAll = await this.cache.get<Movie[]>(allKey);

    if (cachedAll && Array.isArray(cachedAll)) {
      const updatedAll = cachedAll.map((item: Movie) =>
        item.id === movieId ? { ...item, ...updatedMovie } : item
      );

      await this.set(this.getAllConfig(), updatedAll);
      this.logger.debug(`Updated all movies cache with modified movie: ${movieId}`);
    }
    await this.set(this.getDetailConfig(movieId), updatedMovie);
    this.logger.debug(`Updated movie detail cache: ${movieId}`);
  }

}
