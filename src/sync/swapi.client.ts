import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { SwapiResponse, SwapiFilm } from '../movies/interfaces/movie.interface';
import { SWAPI_CONFIG } from '../common/constants/app.constants';
import { ExternalServiceException } from '../common/exceptions/infrastructure.exceptions';

export class SwapiClient {
  private readonly http: AxiosInstance;

  constructor(baseUrl: string = SWAPI_CONFIG.BASE_URL) {
    this.http = axios.create({ 
      baseURL: baseUrl, 
      timeout: SWAPI_CONFIG.TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      }
    });
  }

  async listFilms(): Promise<AxiosResponse<SwapiResponse<SwapiFilm>>> {
    try {
      return await this.http.get('/films');
    } catch (error) {
      throw new ExternalServiceException('SWAPI', 'listFilms', error);
    }
  }

  async getFilmById(id: string): Promise<AxiosResponse<SwapiResponse<SwapiFilm>>> {
    try {
      return await this.http.get(`/films/${id}`);
    } catch (error) {
      throw new ExternalServiceException('SWAPI', 'getFilmById', error);
    }
  }

  async healthCheck(): Promise<boolean> {
    try {
      await this.http.get(SWAPI_CONFIG.HEALTH_CHECK_ENDPOINT);
      return true;
    } catch {
      return false;
    }
  }
}