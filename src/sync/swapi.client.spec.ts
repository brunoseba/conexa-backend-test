import { Test, TestingModule } from '@nestjs/testing';
import { SwapiClient } from './swapi.client';
import { SwapiResponse, SwapiFilm } from '../movies/interfaces/movie.interface';

// Mock axios
const mockAxiosInstance = {
  get: jest.fn(),
};

jest.mock('axios', () => ({
  create: jest.fn(() => mockAxiosInstance),
}));

describe('SwapiClient', () => {
  let client: SwapiClient;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SwapiClient],
    }).compile();

    client = module.get<SwapiClient>(SwapiClient);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(client).toBeDefined();
  });

  describe('constructor', () => {
    it('should create client with default base URL', () => {
      // Act
      const newClient = new SwapiClient();

      // Assert
      expect(newClient).toBeDefined();
    });

    it('should create client with custom base URL', () => {
      // Arrange
      const customUrl = 'https://custom-swapi.com/api';

      // Act
      const newClient = new SwapiClient(customUrl);

      // Assert
      expect(newClient).toBeDefined();
    });
  });

  describe('listFilms', () => {
    it('should make GET request to /films endpoint', async () => {
      // Arrange
      const mockResponse = {
        data: {
          message: 'ok',
          total_records: 1,
          total_pages: 1,
          result: [
            {
              uid: 'swapi-1',
              properties: {
                title: 'A New Hope',
                episode_id: 4,
                director: 'George Lucas',
                producer: 'Gary Kurtz',
                release_date: '1977-05-25',
                opening_crawl: 'It is a period of civil war...',
              },
            },
          ],
        },
      };

      mockAxiosInstance.get.mockResolvedValue(mockResponse);

      // Act
      const result = await client.listFilms();

      // Assert
      expect(result).toEqual(mockResponse);
      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/films');
    });
  });

  describe('getFilmById', () => {
    it('should make GET request to /films/{id} endpoint', async () => {
      // Arrange
      const filmId = 'swapi-1';
      const mockResponse = {
        data: {
          message: 'ok',
          total_records: 1,
          total_pages: 1,
          result: [
            {
              uid: 'swapi-1',
              properties: {
                title: 'A New Hope',
                episode_id: 4,
                director: 'George Lucas',
                producer: 'Gary Kurtz',
                release_date: '1977-05-25',
                opening_crawl: 'It is a period of civil war...',
              },
            },
          ],
        },
      };

      mockAxiosInstance.get.mockResolvedValue(mockResponse);

      // Act
      const result = await client.getFilmById(filmId);

      // Assert
      expect(result).toEqual(mockResponse);
      expect(mockAxiosInstance.get).toHaveBeenCalledWith(`/films/${filmId}`);
    });
  });

  describe('healthCheck', () => {
    it('should return true when endpoint is accessible', async () => {
      // Arrange
      const mockResponse = { status: 200 };

      mockAxiosInstance.get.mockResolvedValue(mockResponse);

      // Act
      const result = await client.healthCheck();

      // Assert
      expect(result).toBe(true);
      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/films');
    });

    it('should return false when endpoint is not accessible', async () => {
      // Arrange
      const error = new Error('Network error');

      mockAxiosInstance.get.mockRejectedValue(error);

      // Act
      const result = await client.healthCheck();

      // Assert
      expect(result).toBe(false);
      expect(mockAxiosInstance.get).toHaveBeenCalledWith('/films');
    });
  });
});
