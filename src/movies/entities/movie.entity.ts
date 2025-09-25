import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn, UpdateDateColumn, Index, Unique } from 'typeorm';

@Entity('movies')
export class Movie {
  @PrimaryGeneratedColumn('uuid') id!: string;

  @Column({ length: 200, nullable: true }) // Temporalmente nullable para migración
  @Index('IDX_movies_title', { unique: false }) // Índice con nombre explícito
  title!: string;

  @Column({ type: 'int', nullable: true })
  @Index('IDX_movies_episode_id', { unique: false }) // Índice con nombre explícito
  episodeId?: number;

  @Column({ length: 100, nullable: true })
  director?: string;

  @Column({ length: 200, nullable: true })
  producer?: string;

  @Column({ type: 'date', nullable: true })
  @Index('IDX_movies_release_date', { unique: false }) // Índice con nombre explícito
  releaseDate?: string;

  @Column({ type: 'text', nullable: true })
  openingCrawl?: string;

  @Index({ unique: true })
  @Column({ nullable: true })
  swapiId?: string;

  @CreateDateColumn() createdAt!: Date;
  @UpdateDateColumn() updatedAt!: Date;
}