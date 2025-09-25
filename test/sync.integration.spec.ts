import { Test, TestingModule } from '@nestjs/testing';
import { SyncService } from '../src/sync/sync.service';
import { MoviesService } from '../src/movies/movies.service';
import { SwapiClient } from '../src/sync/swapi.client';
import { SwapiResponse, SwapiFilm } from '../src/movies/interfaces/movie.interface';

describe('Sync Integration Tests', () => {
  let syncService: SyncService;
  let moviesService: MoviesService;
  let swapiClient: SwapiClient;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      providers: [
        SyncService,
        {
          provide: MoviesService,
          useValue: {
            existsAny: jest.fn(),
            upsertBySwapiId: jest.fn(),
          },
        },
        {
          provide: SwapiClient,
          useValue: {
            listFilms: jest.fn(),
            getFilmById: jest.fn(),
            healthCheck: jest.fn(),
          },
        },
      ],
    }).compile();

    syncService = moduleFixture.get<SyncService>(SyncService);
    moviesService = moduleFixture.get<MoviesService>(MoviesService);
    swapiClient = moduleFixture.get<SwapiClient>(SwapiClient);
  });

  describe('SyncService Integration', () => {
    it('should handle complete sync flow', async () => {
      // Arrange
      const mockSwapiFilm: SwapiFilm = {
        uid: 'swapi-1',
        properties: {
          title: 'A New Hope',
          episode_id: 4,
          director: 'George Lucas',
          producer: 'Gary Kurtz',
          release_date: '1977-05-25',
          opening_crawl: 'It is a period of civil war...',
        },
      };

      const mockSwapiResponse: SwapiResponse<SwapiFilm> = {
        message: 'ok',
        total_records: 1,
        total_pages: 1,
        result: [mockSwapiFilm],
      };

      (swapiClient.listFilms as jest.Mock).mockResolvedValue({ data: mockSwapiResponse });
      (moviesService.upsertBySwapiId as jest.Mock).mockResolvedValue({} as any);

      // Act
      const result = await syncService.syncNow();

      // Assert
      expect(result).toHaveProperty('synced', 1);
      expect(result).toHaveProperty('total', 1);
      expect(result).toHaveProperty('errors', 0);
      expect(result).toHaveProperty('duration');
      expect(swapiClient.listFilms).toHaveBeenCalled();
      expect(moviesService.upsertBySwapiId).toHaveBeenCalledWith(
        'swapi-1',
        expect.objectContaining({
          swapiId: 'swapi-1',
          title: 'A New Hope',
          episodeId: 4,
        }),
      );
    });

    it('should handle health check flow', async () => {
      // Arrange
      (swapiClient.healthCheck as jest.Mock).mockResolvedValue(true);

      // Act
      const result = await syncService.healthCheck();

      // Assert
      expect(result).toBe(true);
      expect(swapiClient.healthCheck).toHaveBeenCalled();
    });
  });
});