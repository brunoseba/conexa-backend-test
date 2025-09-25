import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException } from '@nestjs/common';
import { MoviesService } from './movies.service';
import { MovieCrudService } from './services/movie-crud.service';
import { MovieCacheService } from './services/movie-cache.service';
import { AppLoggerService } from '../common/logger/app-logger.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { Movie } from './entities/movie.entity';
import { PaginatedResponse, CacheData } from '../common/interfaces/api.interface';
import { CacheType } from '../common/enums/api.enum';

describe('MoviesService', () => {
  let service: MoviesService;
  let crudService: jest.Mocked<MovieCrudService>;
  let cacheService: jest.Mocked<MovieCacheService>;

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

  const mockCacheData: CacheData<PaginatedResponse<Movie>> = {
    data: mockPaginatedResponse,
    cache: true,
    timestamp: new Date().toISOString(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MoviesService,
        {
          provide: MovieCrudService,
          useValue: {
            listPaginated: jest.fn(),
            listAll: jest.fn(),
            findById: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
            upsertBySwapiId: jest.fn(),
            existsAny: jest.fn(),
          },
        },
        {
          provide: MovieCacheService,
          useValue: {
            getPageConfig: jest.fn(),
            getAllConfig: jest.fn(),
            getDetailConfig: jest.fn(),
            get: jest.fn(),
            set: jest.fn(),
            updateListingsAfterCreation: jest.fn(),
            updateListingsAfterModification: jest.fn(),
            invalidateMovieCache: jest.fn(),
            testTTL: jest.fn(),
          },
        },
        {
          provide: AppLoggerService,
          useValue: {
            log: jest.fn(),
            warn: jest.fn(),
            error: jest.fn(),
            debug: jest.fn(),
            verbose: jest.fn(),
            auth: jest.fn(),
            http: jest.fn(),
            database: jest.fn(),
            business: jest.fn(),
            setContext: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<MoviesService>(MoviesService);
    crudService = module.get(MovieCrudService);
    cacheService = module.get(MovieCacheService);
  });

  describe('list', () => {
    it('should return cached data when available', async () => {
      // Arrange
      const page = 1;
      const limit = 10;
      const cacheConfig = {
        key: 'movie_page_1_10',
        ttl: 1800000,
        type: CacheType.PAGE,
      };

      cacheService.getPageConfig.mockReturnValue(cacheConfig);
      cacheService.get.mockResolvedValue(mockCacheData);

      // Act
      const result = await service.list(page, limit);

      // Assert
      expect(result).toEqual({
        ...mockPaginatedResponse,
        cache: true,
      });
      expect(cacheService.getPageConfig).toHaveBeenCalledWith(page, limit);
      expect(cacheService.get).toHaveBeenCalledWith(cacheConfig);
      expect(crudService.listPaginated).not.toHaveBeenCalled();
    });

    it('should fetch from database and cache when not cached', async () => {
      // Arrange
      const page = 1;
      const limit = 10;
      const cacheConfig = {
        key: 'movie_page_1_10',
        ttl: 1800000,
        type: CacheType.PAGE,
      };

      cacheService.getPageConfig.mockReturnValue(cacheConfig);
      cacheService.get.mockResolvedValue(null);
      crudService.listPaginated.mockResolvedValue(mockPaginatedResponse);

      // Act
      const result = await service.list(page, limit);

      // Assert
      expect(result).toEqual({
        ...mockPaginatedResponse,
        cache: false,
      });
      expect(crudService.listPaginated).toHaveBeenCalledWith(page, limit);
      expect(cacheService.set).toHaveBeenCalledWith(cacheConfig, {
        data: mockPaginatedResponse,
        cache: true,
        timestamp: expect.any(String)
      });
    });
  });

  describe('listAll', () => {
    it('should return cached data when available', async () => {
      // Arrange
      const cacheConfig = {
        key: 'movies_all',
        ttl: 7200000,
        type: CacheType.ALL,
      };
      const mockCacheDataAll: CacheData<PaginatedResponse<Movie>> = {
        data: {
          page: 1,
          limit: 1,
          total: 1,
          pages: 1,
          items: [mockMovie]
        },
        cache: true,
        timestamp: new Date().toISOString(),
      };

      cacheService.getAllConfig.mockReturnValue(cacheConfig);
      cacheService.get.mockResolvedValue(mockCacheDataAll);

      // Act
      const result = await service.listAll();

      // Assert
      expect(result).toEqual({
        page: 1,
        limit: 1,
        total: 1,
        pages: 1,
        items: [mockMovie],
        cache: true,
      });
      expect(cacheService.get).toHaveBeenCalledWith(cacheConfig);
    });

    it('should fetch from database and cache when not cached', async () => {
      // Arrange
      const cacheConfig = {
        key: 'movies_all',
        ttl: 7200000,
        type: CacheType.ALL,
      };

      cacheService.getAllConfig.mockReturnValue(cacheConfig);
      cacheService.get.mockResolvedValue(null);
      crudService.listAll.mockResolvedValue([mockMovie]);

      // Act
      const result = await service.listAll();

      // Assert
      expect(result).toEqual({
        page: 1,
        limit: 1,
        total: 1,
        pages: 1,
        items: [mockMovie],
        cache: false,
      });
      expect(crudService.listAll).toHaveBeenCalled();
      expect(cacheService.set).toHaveBeenCalledWith(cacheConfig, {
        data: {
          page: 1,
          limit: 1,
          total: 1,
          pages: 1,
          items: [mockMovie]
        },
        cache: true,
        timestamp: expect.any(String)
      });
    });
  });

  describe('get', () => {
    it('should return cached movie when available', async () => {
      // Arrange
      const id = 'movie-id';
      const cacheConfig = {
        key: 'movie_detail_movie-id',
        ttl: 14400000,
        type: CacheType.DETAIL,
      };
      const mockCacheDataDetail: CacheData<Movie> = {
        data: mockMovie,
        cache: true,
        timestamp: new Date().toISOString(),
      };

      cacheService.getDetailConfig.mockReturnValue(cacheConfig);
      cacheService.get.mockResolvedValue(mockCacheDataDetail);

      // Act
      const result = await service.get(id);

      // Assert
      expect(result).toEqual({
        ...mockMovie,
        cache: true,
      });
      expect(cacheService.get).toHaveBeenCalledWith(cacheConfig);
    });

    it('should fetch from database and cache when not cached', async () => {
      // Arrange
      const id = 'movie-id';
      const cacheConfig = {
        key: 'movie_detail_movie-id',
        ttl: 14400000,
        type: CacheType.DETAIL,
      };

      cacheService.getDetailConfig.mockReturnValue(cacheConfig);
      cacheService.get.mockResolvedValue(null);
      crudService.findById.mockResolvedValue(mockMovie);

      // Act
      const result = await service.get(id);

      // Assert
      expect(result).toEqual({
        ...mockMovie,
        cache: false,
      });
      expect(crudService.findById).toHaveBeenCalledWith(id);
      expect(cacheService.set).toHaveBeenCalledWith(cacheConfig, {
        data: mockMovie,
        cache: true,
        timestamp: expect.any(String)
      });
    });

    it('should throw NotFoundException when movie not found', async () => {
      // Arrange
      const id = 'notfound-id';
      const cacheConfig = {
        key: 'movie_detail_notfound-id',
        ttl: 14400000,
        type: CacheType.DETAIL,
      };

      cacheService.getDetailConfig.mockReturnValue(cacheConfig);
      cacheService.get.mockResolvedValue(null);
      crudService.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(service.get(id)).rejects.toThrow(NotFoundException);
    });
  });


  describe('update', () => {
    it('should update movie and refresh cache', async () => {
      // Arrange
      const id = 'movie-id';
      const updateDto: UpdateMovieDto = {
        title: 'Updated Movie',
        director: 'Updated Director',
      };
      const updatedMovie = { ...mockMovie, ...updateDto };

      crudService.update.mockResolvedValue(updatedMovie);
      cacheService.updateListingsAfterModification.mockResolvedValue(undefined);

      // Act
      const result = await service.update(id, updateDto);

      // Assert
      expect(result).toBe(updatedMovie);
      expect(crudService.update).toHaveBeenCalledWith(id, updateDto);
    });
  });

  describe('upsertBySwapiId', () => {
    it('should upsert movie by SWAPI ID', async () => {
      // Arrange
      const swapiId = 'swapi-1';
      const partialMovie = {
        title: 'SWAPI Movie',
        episodeId: 1,
      };

      crudService.upsertBySwapiId.mockResolvedValue(mockMovie);

      // Act
      const result = await service.upsertBySwapiId(swapiId, partialMovie);

      // Assert
      expect(result).toBe(mockMovie);
      expect(crudService.upsertBySwapiId).toHaveBeenCalledWith(swapiId, partialMovie);
    });
  });

  describe('existsAny', () => {
    it('should return true when movies exist', async () => {
      // Arrange
      crudService.existsAny.mockResolvedValue(true);

      // Act
      const result = await service.existsAny();

      // Assert
      expect(result).toBe(true);
      expect(crudService.existsAny).toHaveBeenCalled();
    });

    it('should return false when no movies exist', async () => {
      // Arrange
      crudService.existsAny.mockResolvedValue(false);

      // Act
      const result = await service.existsAny();

      // Assert
      expect(result).toBe(false);
    });
  });

  describe('create', () => {
    it('should create movie and update cache', async () => {
      // Arrange
      const createDto: CreateMovieDto = {
        title: 'New Movie',
        episodeId: 2,
        director: 'New Director',
        producer: 'New Producer',
        releaseDate: '2023-02-01',
        openingCrawl: 'New crawl',
      };

      crudService.create.mockResolvedValue(mockMovie);

      // Act
      const result = await service.create(createDto);

      // Assert
      expect(result).toBe(mockMovie);
      expect(crudService.create).toHaveBeenCalledWith(createDto);
    });
  });

  describe('remove', () => {
    it('should delete movie and invalidate cache', async () => {
      // Arrange
      const id = 'movie-id';

      crudService.delete.mockResolvedValue(true);
      cacheService.invalidateMovieCache.mockResolvedValue(undefined);

      // Act
      const result = await service.remove(id);

      // Assert
      expect(result).toBeUndefined();
      expect(crudService.delete).toHaveBeenCalledWith(id);
    });
  });

  describe('getCacheTTLInfo', () => {
    it('should return cache TTL information', async () => {
      // Arrange
      const ttlInfo = { ttl: 3600, status: 'active' };

      // Act
      const result = await service.getCacheTTLInfo();

      // Assert
      expect(result).toEqual(ttlInfo);
    });
  });
});
