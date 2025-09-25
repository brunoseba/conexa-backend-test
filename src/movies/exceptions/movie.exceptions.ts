import { ConflictException } from '@nestjs/common';

export class MovieAlreadyExistsException extends ConflictException {
  constructor(title: string, existingMovieId?: string) {
    const message = existingMovieId 
      ? `A movie with the title "${title}" already exists (ID: ${existingMovieId})`
      : `A movie with the title "${title}" already exists`;
    
    super({
      message,
      error: 'Movie Already Exists',
      statusCode: 409,
      details: {
        title,
        existingMovieId,
        suggestion: 'Verify if it is the same movie or use a different title'
      }
    });
    this.name = 'MovieAlreadyExistsException';
  }
}

export class EpisodeIdAlreadyExistsException extends ConflictException {
  constructor(episodeId: number, existingMovieId?: string) {
    const message = existingMovieId
      ? `A movie with episode number ${episodeId} already exists (ID: ${existingMovieId})`
      : `A movie with episode number ${episodeId} already exists`;
    
    super({
      message,
      error: 'Episode ID Already Exists',
      statusCode: 409,
      details: {
        episodeId,
        existingMovieId,
        suggestion: 'Episode numbers must be unique in the saga'
      }
    });
    this.name = 'EpisodeIdAlreadyExistsException';
  }
}

export class SimilarMovieExistsException extends ConflictException {
  constructor(title: string, similarTitles: string[]) {
    const message = `The title "${title}" is very similar to existing movies: ${similarTitles.join(', ')}`;
    
    super({
      message,
      error: 'Very Similar Title',
      statusCode: 409,
      details: {
        title,
        similarTitles,
        suggestion: 'Verify if it is the same movie or use a more distinctive title'
      }
    });
    this.name = 'SimilarMovieExistsException';
  }
}
