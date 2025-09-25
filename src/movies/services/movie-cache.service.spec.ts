import { Test, TestingModule } from '@nestjs/testing';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { MovieCacheService } from './movie-cache.service';
import { CacheType } from '../../common/enums/api.enum';
import { CacheData, CacheConfig, PaginatedResponse } from '../../common/interfaces/api.interface';
import { Movie } from '../entities/movie.entity';
import { CACHE_CONFIG } from '../../common/constants/app.constants';

describe('MovieCacheService', () => {
  let service: MovieCacheService;
  let cache: any;

  const mockMovie: Movie = {
    id: 'movie-id',
    title: 'Test Movie',
    episodeId: 1,
    director: 'Test Director',
    producer: 'Test Producer',
    releaseDate: '2023-01-01',
    openingCrawl: 'Test crawl',
    swapiId: 'swapi-1',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPaginatedResponse: PaginatedResponse<Movie> = {
    page: 1,
    limit: 10,
    total: 1,
    pages: 1,
    items: [mockMovie],
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MovieCacheService,
        {
          provide: CACHE_MANAGER,
          useValue: {
            get: jest.fn(),
            set: jest.fn(),
            del: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<MovieCacheService>(MovieCacheService);
    cache = module.get(CACHE_MANAGER);
  });

  describe('get', () => {
    it('should return cached data when available', async () => {
      // Arrange
      const config: CacheConfig = {
        key: 'test_key',
        ttl: 1800000,
        type: CacheType.PAGE,
      };
      const cachedData = mockPaginatedResponse;

      cache.get.mockResolvedValue(cachedData);

      // Act
      const result = await service.get<PaginatedResponse<Movie>>(config);

      // Assert
      expect(result).toEqual({
        data: cachedData,
        cache: true,
        timestamp: expect.any(String),
      });
      expect(cache.get).toHaveBeenCalledWith(config.key);
    });

    it('should return null when no cached data', async () => {
      // Arrange
      const config: CacheConfig = {
        key: 'test_key',
        ttl: 1800000,
        type: CacheType.PAGE,
      };

      cache.get.mockResolvedValue(null);

      // Act
      const result = await service.get<PaginatedResponse<Movie>>(config);

      // Assert
      expect(result).toBeNull();
      expect(cache.get).toHaveBeenCalledWith(config.key);
    });
  });

  describe('set', () => {
    it('should set data in cache', async () => {
      // Arrange
      const config: CacheConfig = {
        key: 'test_key',
        ttl: 1800000,
        type: CacheType.PAGE,
      };
      const data = mockPaginatedResponse;

      cache.set.mockResolvedValue(undefined);

      // Act
      await service.set(config, data);

      // Assert
      expect(cache.set).toHaveBeenCalledWith(config.key, data, config.ttl);
    });
  });

  describe('delete', () => {
    it('should delete data from cache', async () => {
      // Arrange
      const key = 'test_key';

      cache.del.mockResolvedValue(undefined);

      // Act
      await service.delete(key);

      // Assert
      expect(cache.del).toHaveBeenCalledWith(key);
    });
  });

  describe('getPageConfig', () => {
    it('should return page cache configuration', () => {
      // Arrange
      const page = 1;
      const limit = 10;

      // Act
      const result = service.getPageConfig(page, limit);

      // Assert
      expect(result).toEqual({
        key: 'movie_page_1_10',
        ttl: 1800000, // 30 minutes
        type: CacheType.PAGE,
      });
    });
  });

  describe('getDetailConfig', () => {
    it('should return detail cache configuration', () => {
      // Arrange
      const id = 'movie-id';

      // Act
      const result = service.getDetailConfig(id);

      // Assert
      expect(result).toEqual({
        key: 'movie_detail_movie-id',
        ttl: 14400000, // 4 hours
        type: CacheType.DETAIL,
      });
    });
  });

  describe('getAllConfig', () => {
    it('should return all cache configuration', () => {
      // Act
      const result = service.getAllConfig();

      // Assert
      expect(result).toEqual({
        key: 'movies_all',
        ttl: 7200000, // 2 hours
        type: CacheType.ALL,
      });
    });
  });

  describe('invalidateMovieDetail', () => {
    it('should invalidate movie detail cache', async () => {
      // Arrange
      const movieId = 'movie-id';

      cache.del.mockResolvedValue(undefined);

      // Act
      await service.invalidateMovieDetail(movieId);

      // Assert
      expect(cache.del).toHaveBeenCalledWith('movie_detail_movie-id');
    });
  });

  describe('invalidateMovieCache', () => {
    it('should invalidate movie cache without specific ID', async () => {
      // Arrange
      cache.del.mockResolvedValue(undefined);

      // Act
      await service.invalidateMovieCache();

      // Assert
      expect(cache.del).toHaveBeenCalledTimes(2);
      expect(cache.del).toHaveBeenCalledWith('movie_page_1_10');
      expect(cache.del).toHaveBeenCalledWith('movies_all');
    });

    it('should invalidate movie cache with specific ID', async () => {
      // Arrange
      const movieId = 'movie-id';
      cache.del.mockResolvedValue(undefined);

      // Act
      await service.invalidateMovieCache(movieId);

      // Assert
      expect(cache.del).toHaveBeenCalledTimes(3);
      expect(cache.del).toHaveBeenCalledWith('movie_page_1_10');
      expect(cache.del).toHaveBeenCalledWith('movies_all');
      expect(cache.del).toHaveBeenCalledWith('movie_detail_movie-id');
    });
  });

  describe('updateListingsAfterModification', () => {
    it('should update first page cache when movie exists in it', async () => {
      // Arrange
      const movieId = 'movie-id';
      const updatedMovie = { ...mockMovie, title: 'Updated Movie' };
      const cachedPageData = mockPaginatedResponse;

      cache.get.mockResolvedValueOnce(cachedPageData); // First page
      cache.get.mockResolvedValueOnce(null); // All movies
      cache.set.mockResolvedValue(undefined);

      // Act
      await service.updateListingsAfterModification(movieId, updatedMovie);

      // Assert
      expect(cache.get).toHaveBeenCalledWith('movie_page_1_10');
      expect(cache.set).toHaveBeenCalledWith(
        'movie_page_1_10',
        expect.objectContaining({
          items: expect.arrayContaining([
            expect.objectContaining({ title: 'Updated Movie' }),
          ]),
        }),
        CACHE_CONFIG.PAGE_TTL,
      );
    });

    it('should update all movies cache when it exists', async () => {
      // Arrange
      const movieId = 'movie-id';
      const updatedMovie = { ...mockMovie, title: 'Updated Movie' };
      const allMovies = [mockMovie];

      cache.get.mockResolvedValueOnce(null); // First page
      cache.get.mockResolvedValueOnce(allMovies); // All movies
      cache.set.mockResolvedValue(undefined);

      // Act
      await service.updateListingsAfterModification(movieId, updatedMovie);

      // Assert
      expect(cache.get).toHaveBeenCalledWith('movies_all');
      expect(cache.set).toHaveBeenCalledWith(
        'movies_all',
        expect.arrayContaining([
          expect.objectContaining({ title: 'Updated Movie' }),
        ]),
        CACHE_CONFIG.ALL_TTL,
      );
    });

    it('should update movie detail cache', async () => {
      // Arrange
      const movieId = 'movie-id';
      const updatedMovie = { ...mockMovie, title: 'Updated Movie' };

      cache.get.mockResolvedValue(null); // No cached data
      cache.set.mockResolvedValue(undefined);

      // Act
      await service.updateListingsAfterModification(movieId, updatedMovie);

      // Assert
      expect(cache.set).toHaveBeenCalledWith(
        `movie_detail_${movieId}`,
        updatedMovie,
        CACHE_CONFIG.DETAIL_TTL,
      );
    });
  });

  describe('testTTL', () => {
    it('should return TTL information for testing', async () => {
      // Act
      const result = await service.testTTL();

      // Assert
      expect(result).toEqual([
        {
          key: 'test_page',
          ttl: 1800000,
          description: 'Page cache TTL: 1800000ms (30 minutes)',
        },
        {
          key: 'test_detail',
          ttl: 14400000,
          description: 'Detail cache TTL: 14400000ms (240 minutes)',
        },
        {
          key: 'test_all',
          ttl: 7200000,
          description: 'All cache TTL: 7200000ms (120 minutes)',
        },
      ]);
    });
  });
});
