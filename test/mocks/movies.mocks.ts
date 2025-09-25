import { Movie } from '../../src/movies/entities/movie.entity';
import { CreateMovieDto } from '../../src/movies/dto/create-movie.dto';
import { UpdateMovieDto } from '../../src/movies/dto/update-movie.dto';
import { VALID_UUID, VALID_UUID_2 } from './index';

export const mockMovie: Movie = {
  id: VALID_UUID,
  title: 'Test Movie',
  episodeId: 1,
  director: 'Test Director',
  producer: 'Test Producer',
  releaseDate: '2023-01-01',
  openingCrawl: 'Test crawl',
  swapiId: 'swapi-1',
  createdAt: new Date('2025-09-25T15:00:42.837Z'),
  updatedAt: new Date('2025-09-25T15:00:42.837Z'),
};

export const mockCreateMovieDto: CreateMovieDto = {
  title: 'New Movie',
  episodeId: 2,
  director: 'New Director',
  producer: 'New Producer',
  releaseDate: '2023-02-01',
  openingCrawl: 'New crawl',
};

export const mockUpdateMovieDto: UpdateMovieDto = {
  title: 'Updated Movie',
  director: 'Updated Director',
};

export const mockMoviesService = {
  list: jest.fn(),
  get: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
  existsAny: jest.fn(),
  getCacheStatus: jest.fn(),
  getCacheTTLInfo: jest.fn(),
  invalidateAllCache: jest.fn(),
};

export const mockMovieCrudService = {
  create: jest.fn(),
  findById: jest.fn(),
  findByTitle: jest.fn(),
  findByEpisodeId: jest.fn(),
  findSimilarTitles: jest.fn(),
  findAll: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  existsAny: jest.fn(),
  upsertBySwapiId: jest.fn(),
};

export const mockMovieCacheService = {
  getMovies: jest.fn(),
  setMovies: jest.fn(),
  invalidateMovieCache: jest.fn(),
  getCacheStatus: jest.fn(),
  getCacheTTLInfo: jest.fn(),
};
