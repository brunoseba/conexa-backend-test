import { validate } from 'class-validator';
import { CreateMovieDto } from './create-movie.dto';
import { UpdateMovieDto } from './update-movie.dto';

describe('Movie DTOs', () => {
  describe('CreateMovieDto', () => {
    it('should be valid with minimal required data', async () => {
      // Arrange
      const dto = new CreateMovieDto();
      dto.title = 'Test Movie';

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    it('should be valid with all data', async () => {
      // Arrange
      const dto = new CreateMovieDto();
      dto.title = 'Test Movie';
      dto.episodeId = 1;
      dto.director = 'Test Director';
      dto.producer = 'Test Producer';
      dto.releaseDate = '2023-01-01';
      dto.openingCrawl = 'Test crawl';

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    it('should be invalid with empty title', async () => {
      // Arrange
      const dto = new CreateMovieDto();
      dto.title = '';

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('title');
      expect(errors[0].constraints?.isNonEmptyString).toBe('Title cannot be empty');
    });

    it('should be invalid with whitespace-only title', async () => {
      // Arrange
      const dto = new CreateMovieDto();
      dto.title = '   ';

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('title');
      expect(errors[0].constraints?.isNonEmptyString).toBe('Title cannot be empty');
    });

    it('should be invalid with negative episode ID', async () => {
      // Arrange
      const dto = new CreateMovieDto();
      dto.title = 'Test Movie';
      dto.episodeId = -1;

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('episodeId');
      expect(errors[0].constraints?.min).toBe('Episode ID must be greater than 0');
    });

    it('should be invalid with invalid release date format', async () => {
      // Arrange
      const dto = new CreateMovieDto();
      dto.title = 'Test Movie';
      dto.releaseDate = 'invalid-date';

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('releaseDate');
      expect(errors[0].constraints?.isValidDateFormat).toBe('Release date must be in YYYY-MM-DD format and be a valid date');
    });

    it('should be invalid with invalid date (not a real date)', async () => {
      // Arrange
      const dto = new CreateMovieDto();
      dto.title = 'Test Movie';
      dto.releaseDate = '2023-02-30'; // February 30th doesn't exist

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('releaseDate');
      expect(errors[0].constraints?.isValidDateFormat).toBe('Release date must be in YYYY-MM-DD format and be a valid date');
    });

    it('should be invalid with title too long', async () => {
      // Arrange
      const dto = new CreateMovieDto();
      dto.title = 'A'.repeat(201); // Exceeds 200 character limit

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('title');
      expect(errors[0].constraints?.maxLength).toBe('Title cannot exceed 200 characters');
    });
  });

  describe('UpdateMovieDto', () => {
    it('should be valid with partial data', async () => {
      // Arrange
      const dto = new UpdateMovieDto();
      dto.title = 'Updated Movie';

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    it('should be valid with all data', async () => {
      // Arrange
      const dto = new UpdateMovieDto();
      dto.title = 'Updated Movie';
      dto.episodeId = 2;
      dto.director = 'Updated Director';
      dto.producer = 'Updated Producer';
      dto.releaseDate = '2023-02-01';
      dto.openingCrawl = 'Updated crawl';

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    it('should be valid with empty object', async () => {
      // Arrange
      const dto = new UpdateMovieDto();

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(0);
    });

    it('should be invalid with negative episode ID', async () => {
      // Arrange
      const dto = new UpdateMovieDto();
      dto.episodeId = -1;

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('episodeId');
      expect(errors[0].constraints?.min).toBe('Episode ID must be greater than 0');
    });

    it('should be invalid with invalid release date format', async () => {
      // Arrange
      const dto = new UpdateMovieDto();
      dto.releaseDate = 'invalid-date';

      // Act
      const errors = await validate(dto);

      // Assert
      expect(errors).toHaveLength(1);
      expect(errors[0].property).toBe('releaseDate');
      expect(errors[0].constraints?.isValidDateFormat).toBe('Release date must be in YYYY-MM-DD format and be a valid date');
    });
  });
});
