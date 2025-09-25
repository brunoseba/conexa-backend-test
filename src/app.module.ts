import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { ThrottlerModule } from '@nestjs/throttler';

import { ConfigModule } from './config/config.module';
import { AppConfigService } from './config/config.service';

import { CommonModule } from './common/common.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { MoviesModule } from './movies/movies.module';
import { SyncModule } from './sync/sync.module';
import { HealthModule } from './health/health.module';

import { User } from './users/entities/user.entity';
import { Movie } from './movies/entities/movie.entity';

@Module({
  imports: [
    ConfigModule,
    ThrottlerModule.forRoot([{ ttl: 60, limit: 60 }]),
    TypeOrmModule.forRootAsync({
      inject: [AppConfigService],
      useFactory: (cfg: AppConfigService) => ({
        type: 'postgres',
        host: cfg.dbHost,
        port: cfg.dbPort,
        username: cfg.dbUser,
        password: cfg.dbPassword,
        database: cfg.dbName,
        entities: [User, Movie],
        synchronize: true, // ✅ Siempre sincronizar - más simple para este proyecto
        logging: cfg.dbLogging,
      }),
    }),
    ScheduleModule.forRoot(),

    CommonModule,
    AuthModule,
    UsersModule,
    MoviesModule,
    SyncModule,
    HealthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}

