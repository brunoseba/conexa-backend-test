import { Test, TestingModule } from '@nestjs/testing';
import { SyncService, SyncResult } from './sync.service';
import { MoviesService } from '../movies/movies.service';
import { SwapiClient } from './swapi.client';
import { SwapiResponse, SwapiFilm } from '../movies/interfaces/movie.interface';
import { ExternalServiceException } from '../common/exceptions/infrastructure.exceptions';

describe('SyncService', () => {
  let service: SyncService;
  let moviesService: jest.Mocked<MoviesService>;
  let swapiClient: jest.Mocked<SwapiClient>;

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

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SyncService,
        {
          provide: MoviesService,
          useValue: {
            existsAny: jest.fn(),
            upsertBySwapiId: jest.fn(),
            invalidateAllCache: jest.fn(),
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

    service = module.get<SyncService>(SyncService);
    moviesService = module.get(MoviesService);
    swapiClient = module.get(SwapiClient);
  });

  describe('onModuleInit', () => {
    it('should run initial sync when no movies exist', async () => {
      // Arrange
      moviesService.existsAny.mockResolvedValue(false);
      swapiClient.listFilms.mockResolvedValue({ data: mockSwapiResponse } as any);
      moviesService.upsertBySwapiId.mockResolvedValue({} as any);

      // Act
      await service.onModuleInit();

      // Assert
      expect(moviesService.existsAny).toHaveBeenCalled();
      expect(swapiClient.listFilms).toHaveBeenCalled();
      expect(moviesService.upsertBySwapiId).toHaveBeenCalledWith(
        'swapi-1',
        expect.objectContaining({
          swapiId: 'swapi-1',
          title: 'A New Hope',
          episodeId: 4,
          director: 'George Lucas',
          producer: 'Gary Kurtz',
          releaseDate: '1977-05-25',
          openingCrawl: 'It is a period of civil war...',
        }),
      );
    });

    it('should not run initial sync when movies exist', async () => {
      // Arrange
      moviesService.existsAny.mockResolvedValue(true);

      // Act
      await service.onModuleInit();

      // Assert
      expect(moviesService.existsAny).toHaveBeenCalled();
      expect(swapiClient.listFilms).not.toHaveBeenCalled();
    });

    it('should handle initial sync errors gracefully', async () => {
      // Arrange
      moviesService.existsAny.mockResolvedValue(false);
      swapiClient.listFilms.mockRejectedValue(new Error('SWAPI error'));

      // Act
      await service.onModuleInit();

      // Assert
      expect(moviesService.existsAny).toHaveBeenCalled();
      expect(swapiClient.listFilms).toHaveBeenCalled();
    });
  });

  describe('syncNow', () => {
    it('should sync movies successfully', async () => {
      // Arrange
      const singleFilmResponse: SwapiResponse<SwapiFilm> = {
        message: 'ok',
        total_records: 1,
        total_pages: 1,
        result: [mockSwapiFilm],
      };
      
      swapiClient.listFilms.mockResolvedValue({ data: singleFilmResponse } as any);
      moviesService.upsertBySwapiId.mockResolvedValue({} as any);

      // Act
      const result = await service.syncNow();

      // Assert
      expect(result).toEqual({
        synced: 1,
        total: 1,
        errors: 0,
        duration: expect.any(Number),
      });
      expect(swapiClient.listFilms).toHaveBeenCalled();
      expect(moviesService.upsertBySwapiId).toHaveBeenCalledWith(
        'swapi-1',
        expect.objectContaining({
          swapiId: 'swapi-1',
          title: 'A New Hope',
          episodeId: 4,
        }),
      );
      expect(moviesService.invalidateAllCache).toHaveBeenCalled();
    });

    it('should handle partial sync with errors', async () => {
      // Arrange
      const filmsWithError = [
        mockSwapiFilm,
        {
          uid: 'swapi-2',
          properties: {
            title: 'The Empire Strikes Back',
            episode_id: 5,
            director: 'Irvin Kershner',
            producer: 'Gary Kurtz',
            release_date: '1980-05-21',
            opening_crawl: 'It is a dark time...',
          },
        },
      ];

      const responseWithErrors: SwapiResponse<SwapiFilm> = {
        message: 'ok',
        total_records: 2,
        total_pages: 1,
        result: filmsWithError,
      };

      swapiClient.listFilms.mockResolvedValue({ data: responseWithErrors } as any);
      moviesService.upsertBySwapiId
        .mockResolvedValueOnce({} as any) // First film succeeds
        .mockRejectedValueOnce(new Error('Database error')); // Second film fails

      // Act
      const result = await service.syncNow();

      // Assert
      expect(result).toEqual({
        synced: 1,
        total: 2,
        errors: 1,
        duration: expect.any(Number),
      });
      expect(moviesService.invalidateAllCache).toHaveBeenCalled();
    });

    it('should throw ExternalServiceException when SWAPI fails', async () => {
      // Arrange
      const error = new Error('SWAPI connection failed');
      swapiClient.listFilms.mockRejectedValue(error);

      // Act & Assert
      await expect(service.syncNow()).rejects.toThrow(ExternalServiceException);
    });
  });

  describe('extractFilmsFromResponse', () => {
    it('should extract films from SWAPI response', () => {
      // Act
      const result = (service as any).extractFilmsFromResponse(mockSwapiResponse);

      // Assert
      expect(result).toEqual([mockSwapiFilm]);
    });

    it('should handle response with empty result', () => {
      // Arrange
      const emptyResponse: SwapiResponse<SwapiFilm> = {
        ...mockSwapiResponse,
        result: [],
      };

      // Act
      const result = (service as any).extractFilmsFromResponse(emptyResponse);

      // Assert
      expect(result).toEqual([]);
    });
  });

  describe('mapSwapiFilmToMovieData', () => {
    it('should map SWAPI film to movie data', () => {
      // Act
      const result = (service as any).mapSwapiFilmToMovieData(mockSwapiFilm);

      // Assert
      expect(result).toEqual({
        swapiId: 'swapi-1',
        title: 'A New Hope',
        episodeId: 4,
        director: 'George Lucas',
        producer: 'Gary Kurtz',
        releaseDate: '1977-05-25',
        openingCrawl: 'It is a period of civil war...',
      });
    });

    it('should handle film with missing episode_id', () => {
      // Arrange
      const filmWithoutEpisode: SwapiFilm = {
        ...mockSwapiFilm,
        properties: {
          ...mockSwapiFilm.properties,
          episode_id: undefined as any,
        },
      };

      // Act
      const result = (service as any).mapSwapiFilmToMovieData(filmWithoutEpisode);

      // Assert
      expect(result.episodeId).toBeUndefined();
    });
  });

  describe('healthCheck', () => {
    it('should return health check result', async () => {
      // Arrange
      swapiClient.healthCheck.mockResolvedValue(true);

      // Act
      const result = await service.healthCheck();

      // Assert
      expect(result).toBe(true);
      expect(swapiClient.healthCheck).toHaveBeenCalled();
    });

    it('should return false when health check fails', async () => {
      // Arrange
      swapiClient.healthCheck.mockResolvedValue(false);

      // Act
      const result = await service.healthCheck();

      // Assert
      expect(result).toBe(false);
      expect(swapiClient.healthCheck).toHaveBeenCalled();
    });
  });

  describe('nightlySync', () => {
    it('should call syncNow for nightly sync', async () => {
      // Arrange
      const syncResult: SyncResult = {
        synced: 1,
        total: 1,
        errors: 0,
        duration: 1000,
      };

      jest.spyOn(service, 'syncNow').mockResolvedValue(syncResult);

      // Act
      const result = await service.nightlySync();

      // Assert
      expect(result).toBe(syncResult);
      expect(service.syncNow).toHaveBeenCalled();
    });
  });
});
