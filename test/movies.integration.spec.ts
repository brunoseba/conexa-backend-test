import { Test, TestingModule } from '@nestjs/testing';
import { MoviesService } from '../src/movies/movies.service';
import { MovieCrudService } from '../src/movies/services/movie-crud.service';
import { MovieCacheService } from '../src/movies/services/movie-cache.service';
import { CreateMovieDto } from '../src/movies/dto/create-movie.dto';
import { UpdateMovieDto } from '../src/movies/dto/update-movie.dto';
import { Movie } from '../src/movies/entities/movie.entity';

describe('Movies Integration Tests', () => {
  let moviesService: MoviesService;
  let crudService: MovieCrudService;
  let cacheService: MovieCacheService;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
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
      ],
    }).compile();

    moviesService = moduleFixture.get<MoviesService>(MoviesService);
    crudService = moduleFixture.get<MovieCrudService>(MovieCrudService);
    cacheService = moduleFixture.get<MovieCacheService>(MovieCacheService);
  });

  describe('MoviesService Integration', () => {
    it('should handle complete movie creation flow', async () => {
      // Arrange
      const createDto: CreateMovieDto = {
        title: 'Integration Test Movie',
        episodeId: 1,
        director: 'Test Director',
        producer: 'Test Producer',
        releaseDate: '2023-01-01',
        openingCrawl: 'Test crawl',
      };

      const mockMovie: Movie = {
        id: 'movie-id',
        ...createDto,
        swapiId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (crudService.create as jest.Mock).mockResolvedValue(mockMovie);
      jest.spyOn(moviesService as any, 'updateListingsAfterCreation').mockResolvedValue(undefined);

      // Act
      const result = await moviesService.create(createDto);

      // Assert
      expect(result).toEqual(mockMovie);
      expect(crudService.create).toHaveBeenCalledWith(createDto);
    });

    it('should handle complete movie update flow', async () => {
      // Arrange
      const id = 'movie-id';
      const updateDto: UpdateMovieDto = {
        title: 'Updated Integration Test Movie',
        director: 'Updated Director',
      };

      const updatedMovie: Movie = {
        id,
        title: updateDto.title!,
        episodeId: 1,
        director: updateDto.director!,
        producer: 'Test Producer',
        releaseDate: '2023-01-01',
        openingCrawl: 'Test crawl',
        swapiId: undefined,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      (crudService.update as jest.Mock).mockResolvedValue(updatedMovie);
      (cacheService.updateListingsAfterModification as jest.Mock).mockResolvedValue(undefined);

      // Act
      const result = await moviesService.update(id, updateDto);

      // Assert
      expect(result).toEqual(updatedMovie);
      expect(crudService.update).toHaveBeenCalledWith(id, updateDto);
      expect(cacheService.updateListingsAfterModification).toHaveBeenCalledWith(id, updatedMovie);
    });
  });
});