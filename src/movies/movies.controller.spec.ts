import { Test, TestingModule } from '@nestjs/testing';
import { MoviesController } from './movies.controller';
import { MoviesService } from './movies.service';
import { CreateMovieDto } from './dto/create-movie.dto';
import { UpdateMovieDto } from './dto/update-movie.dto';
import { 
  mockMovie, 
  mockCreateMovieDto, 
  mockUpdateMovieDto,
  mockMoviesService,
  VALID_UUID,
  resetAllMocks 
} from '../../test/mocks';

describe('MoviesController', () => {
  let controller: MoviesController;
  let moviesService: jest.Mocked<MoviesService>;

  beforeEach(async () => {
    resetAllMocks();
    
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MoviesController],
      providers: [
        { provide: MoviesService, useValue: mockMoviesService },
      ],
    }).compile();

    controller = module.get<MoviesController>(MoviesController);
    moviesService = module.get(MoviesService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('list', () => {
    it('should return paginated movies list', async () => {
      const mockListResponse = {
        page: 1,
        limit: 10,
        total: 1,
        pages: 1,
        items: [mockMovie],
        cache: false,
      };

      mockMoviesService.list.mockResolvedValue(mockListResponse);

      const result = await controller.list();

      expect(result).toBe(mockListResponse);
      expect(mockMoviesService.list).toHaveBeenCalledWith(1, 10);
    });
  });

  describe('get', () => {
    it('should return a specific movie', async () => {
      const movieId = VALID_UUID;
      const mockMovieWithCache = { ...mockMovie, cache: false };

      mockMoviesService.get.mockResolvedValue(mockMovieWithCache);

      const result = await controller.get(movieId);

      expect(result).toBe(mockMovieWithCache);
      expect(mockMoviesService.get).toHaveBeenCalledWith(movieId);
    });
  });

  describe('create', () => {
    it('should create a new movie', async () => {
      mockMoviesService.create.mockResolvedValue(mockMovie);

      const result = await controller.create(mockCreateMovieDto);

      expect(result).toBe(mockMovie);
      expect(mockMoviesService.create).toHaveBeenCalledWith(mockCreateMovieDto);
    });
  });

  describe('update', () => {
    it('should update an existing movie', async () => {
      const movieId = VALID_UUID;
      const updatedMovie = { ...mockMovie, ...mockUpdateMovieDto };
      mockMoviesService.update.mockResolvedValue(updatedMovie);

      const result = await controller.update(movieId, mockUpdateMovieDto);

      expect(result).toBe(updatedMovie);
      expect(mockMoviesService.update).toHaveBeenCalledWith(movieId, mockUpdateMovieDto);
    });
  });

  describe('remove', () => {
    it('should delete a movie and return deleted: true', async () => {
      const movieId = VALID_UUID;
      mockMoviesService.remove.mockResolvedValue(undefined);

      const result = await controller.remove(movieId);

      expect(result).toEqual({ deleted: true });
      expect(mockMoviesService.remove).toHaveBeenCalledWith(movieId);
    });
  });

  describe('debug endpoints', () => {
    it('should return cache status', async () => {
      const result = await controller.getCacheStatus();

      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('timestamp');
      expect(result).toHaveProperty('note');
    });

    it('should return cache TTL info', async () => {
      const mockTTLInfo = { ttl: 3600, status: 'active' };

      mockMoviesService.getCacheTTLInfo.mockResolvedValue(mockTTLInfo);

      const result = await controller.getCacheTTL();

      expect(result).toBe(mockTTLInfo);
      expect(mockMoviesService.getCacheTTLInfo).toHaveBeenCalled();
    });
  });
});