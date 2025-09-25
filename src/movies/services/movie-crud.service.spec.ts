import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MovieCrudService } from './movie-crud.service';
import { MovieCacheService } from './movie-cache.service';
import { Movie } from '../entities/movie.entity';
import { CreateMovieDto } from '../dto/create-movie.dto';
import { UpdateMovieDto } from '../dto/update-movie.dto';
import { MovieCreateData } from '../interfaces/movie.interface';

const VALID_UUID = 'a1b2c3d4-e5f6-7890-abcd-ef1234567890';
const INVALID_UUID = '00000000-0000-0000-0000-000000000000';

describe('MovieCrudService', () => {
  let service: MovieCrudService;
  let repository: jest.Mocked<Repository<Movie>>;
  let cacheService: jest.Mocked<MovieCacheService>;

  const mockMovie: Movie = {
    id: VALID_UUID,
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

  beforeEach(async () => {
    const mockQueryBuilder = {
      select: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      orWhere: jest.fn().mockReturnThis(),
      getMany: jest.fn().mockResolvedValue([]),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MovieCrudService,
        {
          provide: getRepositoryToken(Movie),
          useValue: {
            create: jest.fn(),
            save: jest.fn(),
            findOne: jest.fn(),
            find: jest.fn(),
            findAndCount: jest.fn(),
            delete: jest.fn(),
            remove: jest.fn(),
            upsert: jest.fn(),
            count: jest.fn(),
            createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
          },
        },
        {
          provide: MovieCacheService,
          useValue: {
            invalidateMovieCache: jest.fn(),
            invalidateMovieDetail: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<MovieCrudService>(MovieCrudService);
    repository = module.get(getRepositoryToken(Movie));
    cacheService = module.get(MovieCacheService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new movie', async () => {
      // Arrange
      const createDto: CreateMovieDto = {
        title: 'New Movie',
        episodeId: 2,
        director: 'New Director',
        producer: 'New Producer',
        releaseDate: '2023-02-01',
        openingCrawl: 'New crawl',
      };

      // Mock validation methods to return no conflicts
      repository.findOne.mockResolvedValue(null); // No existing movie by title
      repository.createQueryBuilder.mockReturnValue({
        select: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        orWhere: jest.fn().mockReturnThis(),
        getMany: jest.fn().mockResolvedValue([]), // No similar movies
      } as any);
      
      repository.create.mockReturnValue(mockMovie);
      repository.save.mockResolvedValue(mockMovie);

      // Act
      const result = await service.create(createDto);

      // Assert
      expect(result).toEqual({
        ...mockMovie,
        validationInfo: {
          warnings: [],
          similarMovies: []
        }
      });
      expect(repository.create).toHaveBeenCalledWith(createDto);
      expect(repository.save).toHaveBeenCalledWith(mockMovie);
    });
  });

  describe('findById', () => {
    it('should find movie by id', async () => {
      // Arrange
      const movieId = VALID_UUID;
      repository.findOne.mockResolvedValue(mockMovie);

      // Act
      const result = await service.findById(movieId);

      // Assert
      expect(result).toBe(mockMovie);
      expect(repository.findOne).toHaveBeenCalledWith({ where: { id: movieId } });
    });

    it('should return null when movie not found', async () => {
      // Arrange
      const movieId = INVALID_UUID;
      repository.findOne.mockResolvedValue(null);

      // Act
      const result = await service.findById(movieId);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('listPaginated', () => {
    it('should return paginated movies', async () => {
      // Arrange
      const page = 1;
      const limit = 10;
      const mockResult: [Movie[], number] = [[mockMovie], 1];

      repository.findAndCount.mockResolvedValue(mockResult);

      // Act
      const result = await service.listPaginated(page, limit);

      // Assert
      expect(result).toEqual({
        page: 1,
        limit: 10,
        total: 1,
        pages: 1,
        items: [mockMovie],
      });
      expect(repository.findAndCount).toHaveBeenCalledWith({
        skip: 0,
        take: 10,
        order: { createdAt: 'DESC' },
      });
    });

    it('should handle different page and limit', async () => {
      // Arrange
      const page = 2;
      const limit = 5;
      const mockResult: [Movie[], number] = [[mockMovie], 1];

      repository.findAndCount.mockResolvedValue(mockResult);

      // Act
      const result = await service.listPaginated(page, limit);

      // Assert
      expect(result.page).toBe(2);
      expect(result.limit).toBe(5);
      expect(repository.findAndCount).toHaveBeenCalledWith({
        skip: 5,
        take: 5,
        order: { createdAt: 'DESC' },
      });
    });
  });

  describe('listAll', () => {
    it('should return all movies', async () => {
      // Arrange
      repository.find.mockResolvedValue([mockMovie]);

      // Act
      const result = await service.listAll();

      // Assert
      expect(result).toEqual([mockMovie]);
      expect(repository.find).toHaveBeenCalledWith({
        order: { createdAt: 'DESC' },
      });
    });
  });

  describe('update', () => {
    it('should update existing movie', async () => {
      // Arrange
      const movieId = VALID_UUID;
      const updateDto: UpdateMovieDto = {
        title: 'Updated Movie',
        director: 'Updated Director',
      };

      const updatedMovie = { ...mockMovie, ...updateDto };
      repository.findOne.mockResolvedValue(mockMovie);
      repository.save.mockResolvedValue(updatedMovie);

      // Act
      const result = await service.update(movieId, updateDto);

      // Assert
      expect(result).toBe(updatedMovie);
      expect(repository.findOne).toHaveBeenCalledWith({ where: { id: movieId } });
      expect(repository.save).toHaveBeenCalledWith(expect.objectContaining(updateDto));
    });

    it('should return null when movie not found', async () => {
      // Arrange
      const movieId = INVALID_UUID;
      repository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.update(movieId, { title: 'Updated' })).rejects.toThrow(`Movie with id ${INVALID_UUID} not found`);
    });
  });

  describe('delete', () => {
    it('should delete movie', async () => {
      // Arrange
      const movieId = VALID_UUID;
      repository.findOne.mockResolvedValue(mockMovie);
      repository.remove.mockResolvedValue(mockMovie);

      // Act
      const result = await service.delete(movieId);

      // Assert
      expect(result).toBe(true);
      expect(repository.findOne).toHaveBeenCalledWith({ where: { id: movieId } });
      expect(repository.remove).toHaveBeenCalledWith(mockMovie);
      expect(cacheService.invalidateMovieCache).toHaveBeenCalledWith(movieId);
    });

    it('should return false when no movie was deleted', async () => {
      // Arrange
      const movieId = INVALID_UUID;
      repository.findOne.mockResolvedValue(null);

      // Act & Assert
      await expect(service.delete(movieId)).rejects.toThrow(`Movie with id ${INVALID_UUID} not found`);
    });
  });

  describe('upsertBySwapiId', () => {
    it('should create new movie when not exists', async () => {
      // Arrange
      const swapiId = 'swapi-1';
      const movieData: MovieCreateData = {
        title: 'New Movie',
        episodeId: 1,
        director: 'Director',
        producer: 'Producer',
        releaseDate: '2023-01-01',
        openingCrawl: 'Crawl',
        swapiId: swapiId,
      };

      repository.upsert.mockResolvedValue({ generatedMaps: [mockMovie], identifiers: [], raw: [] });

      // Act
      const result = await service.upsertBySwapiId(swapiId, movieData);

      // Assert
      expect(result).toBe(mockMovie);
      expect(repository.upsert).toHaveBeenCalledWith({ swapiId, ...movieData }, ['swapiId']);
      expect(cacheService.invalidateMovieCache).toHaveBeenCalledWith();
    });

    it('should update existing movie', async () => {
      // Arrange
      const swapiId = 'swapi-1';
      const movieData: MovieCreateData = {
        title: 'Updated Movie',
        episodeId: 1,
        director: 'Director',
        producer: 'Producer',
        releaseDate: '2023-01-01',
        openingCrawl: 'Crawl',
        swapiId: swapiId,
      };

      const updatedMovie = { ...mockMovie, ...movieData };
      repository.upsert.mockResolvedValue({ generatedMaps: [updatedMovie], identifiers: [], raw: [] });

      // Act
      const result = await service.upsertBySwapiId(swapiId, movieData);

      // Assert
      expect(result).toBe(updatedMovie);
      expect(repository.upsert).toHaveBeenCalledWith({ swapiId, ...movieData }, ['swapiId']);
      expect(cacheService.invalidateMovieCache).toHaveBeenCalledWith();
    });
  });

  describe('existsAny', () => {
    it('should return true when movies exist', async () => {
      // Arrange
      repository.count.mockResolvedValue(1);

      // Act
      const result = await service.existsAny();

      // Assert
      expect(result).toBe(true);
      expect(repository.count).toHaveBeenCalled();
    });

    it('should return false when no movies exist', async () => {
      // Arrange
      repository.count.mockResolvedValue(0);

      // Act
      const result = await service.existsAny();

      // Assert
      expect(result).toBe(false);
    });
  });
});
