import { SwapiResponse, SwapiFilm } from '../../src/movies/interfaces/movie.interface';
import { SyncResult } from '../../src/sync/sync.service';

export const mockSwapiFilm: SwapiFilm = {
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

export const mockSwapiFilm2: SwapiFilm = {
  uid: 'swapi-2',
  properties: {
    title: 'The Empire Strikes Back',
    episode_id: 5,
    director: 'Irvin Kershner',
    producer: 'Gary Kurtz',
    release_date: '1980-05-21',
    opening_crawl: 'It is a dark time for the Rebellion...',
  },
};

export const mockSwapiResponse: SwapiResponse<SwapiFilm> = {
  message: 'ok',
  total_records: 1,
  total_pages: 1,
  result: [mockSwapiFilm],
};

export const mockSwapiResponseMultiple: SwapiResponse<SwapiFilm> = {
  message: 'ok',
  total_records: 2,
  total_pages: 1,
  result: [mockSwapiFilm, mockSwapiFilm2],
};

export const mockSyncResult: SyncResult = {
  synced: 1,
  total: 1,
  errors: 0,
  duration: 100,
};

export const mockSyncService = {
  syncNow: jest.fn(),
  getLastSyncInfo: jest.fn(),
};

export const mockSwapiClient = {
  listFilms: jest.fn(),
  getFilm: jest.fn(),
};
