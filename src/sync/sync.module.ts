import { Module } from '@nestjs/common';
import { MoviesModule } from '../movies/movies.module';
import { SyncService } from './sync.service';
import { SyncController } from './sync.controller';
import { SwapiClient } from './swapi.client';

@Module({
  imports: [MoviesModule],
  providers: [SyncService, SwapiClient],
  controllers: [SyncController],
  exports: [SyncService],
})
export class SyncModule {}