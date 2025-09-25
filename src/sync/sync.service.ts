import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { MoviesService } from '../movies/movies.service';
import { SwapiClient } from './swapi.client';
import { SwapiResponse, SwapiFilm } from '../movies/interfaces/movie.interface';
import { MovieCreateData } from '../movies/interfaces/movie.interface';
import { ExternalServiceException } from '../common/exceptions/infrastructure.exceptions';

export interface SyncResult {
  synced: number;
  total: number;
  errors: number;
  duration: number;
}

@Injectable()
export class SyncService implements OnModuleInit {
  private readonly logger = new Logger(SyncService.name);

  constructor(
    private readonly movies: MoviesService,
    private readonly client: SwapiClient,
  ) {}

  async onModuleInit(): Promise<void> {
    try {
      const hasMovies = await this.movies.existsAny();
      if (!hasMovies) {
        this.logger.log('Movies empty on boot → running initial SWAPI sync');
        await this.syncNow();
      }
    } catch (error) {
      this.logger.error(`Initial sync failed: ${error instanceof Error ? error.message : error}`);
    }
  }

  @Cron(CronExpression.EVERY_DAY_AT_1AM)
  async nightlySync(): Promise<SyncResult> {
    this.logger.log('Starting nightly SWAPI sync');
    return this.syncNow();
  }

  async syncNow(): Promise<SyncResult> {
    const startTime = Date.now();
    
    try {
      const response = await this.client.listFilms();
      const films = this.extractFilmsFromResponse(response.data);
      
      this.logger.log(`SWAPI films fetched: ${films.length}`);

      const result = await this.processFilms(films);
      const duration = Date.now() - startTime;
      
      await this.movies.invalidateAllCache();
      this.logger.log(`Sync completed: ${result.synced}/${result.total} upserted in ${duration}ms - Cache invalidated`);
      
      return {
        ...result,
        duration
      };
    } catch (error) {
      throw new ExternalServiceException('SWAPI', 'syncNow', error);
    }
  }

  private extractFilmsFromResponse(data: SwapiResponse<SwapiFilm>): SwapiFilm[] {
    return data?.result || [];
  }

  private async processFilms(films: SwapiFilm[]): Promise<Omit<SyncResult, 'duration'>> {
    let synced = 0;
    let errors = 0;

    for (const film of films) {
      try {
        const movieData = this.mapSwapiFilmToMovieData(film);
        await this.movies.upsertBySwapiId(film.uid, movieData);
        synced++;
      } catch (error) {
        this.logger.error(`Upsert error uid=${film.uid}: ${error instanceof Error ? error.message : error}`);
        errors++;
      }
    }

    return {
      synced,
      total: films.length,
      errors
    };
  }

  private mapSwapiFilmToMovieData(film: SwapiFilm): MovieCreateData {
    const properties = film.properties;
    
    return {
      swapiId: film.uid,
      title: properties.title,
      episodeId: Number(properties.episode_id) || undefined,
      director: properties.director,
      producer: properties.producer,
      releaseDate: properties.release_date,
      openingCrawl: properties.opening_crawl,
    };
  }

  async healthCheck(): Promise<boolean> {
    return this.client.healthCheck();
  }
}