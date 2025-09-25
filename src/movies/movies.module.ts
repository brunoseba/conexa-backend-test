import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-yet';
import { MoviesController } from './movies.controller';
import { MoviesService } from './movies.service';
import { MovieCrudService } from './services/movie-crud.service';
import { MovieCacheService } from './services/movie-cache.service';
import { Movie } from './entities/movie.entity';
import { CACHE_CONFIG } from '../common/constants/app.constants';
import { AppLoggerService } from '../common/logger/app-logger.service';

@Module({
  imports: [TypeOrmModule.forFeature([Movie])],
  controllers: [MoviesController],
  providers: [
    MoviesService,
    MovieCrudService,
    MovieCacheService,
    {
      provide: CACHE_MANAGER,
      useFactory: async (logger: AppLoggerService) => {
        const url = process.env.REDIS_URL || 'redis://redis:6379';
        logger.setContext('MoviesModule');
        logger.database('Configuring Redis cache', { url, ttl: CACHE_CONFIG.DEFAULT_TTL });
        
        const store = await redisStore({ 
          url,
          database: 0,
          ttl: CACHE_CONFIG.DEFAULT_TTL,
        });
        
        logger.database('Redis cache configured successfully', { 
          url, 
          ttl: CACHE_CONFIG.DEFAULT_TTL,
          ttlHours: CACHE_CONFIG.DEFAULT_TTL / (1000 * 60 * 60)
        });
        return store;
      },
      inject: [AppLoggerService],
    },
  ],
  exports: [MoviesService],
})
export class MoviesModule {}
