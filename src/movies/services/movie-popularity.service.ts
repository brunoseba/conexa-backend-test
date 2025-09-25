import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class MoviePopularityService {
  private readonly logger = new Logger(MoviePopularityService.name);
  private readonly accessCounts = new Map<string, number>();
  private readonly lastAccess = new Map<string, Date>();

  trackAccess(movieId: string): void {
    const currentCount = this.accessCounts.get(movieId) || 0;
    this.accessCounts.set(movieId, currentCount + 1);
    this.lastAccess.set(movieId, new Date());
  }

  isPopular(movieId: string): boolean {
    const count = this.accessCounts.get(movieId) || 0;
    const lastAccessTime = this.lastAccess.get(movieId);
    
    if (!lastAccessTime) return false;
    
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const isRecent = lastAccessTime > oneHourAgo;
    
    return count >= 10 && isRecent;
  }

  getPopularMovies(limit: number = 10): string[] {
    const sorted = Array.from(this.accessCounts.entries())
      .sort(([, a], [, b]) => b - a)
      .slice(0, limit)
      .map(([movieId]) => movieId);
    
    return sorted;
  }

  cleanupOldMetrics(): void {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    for (const [movieId, lastAccessTime] of this.lastAccess.entries()) {
      if (lastAccessTime < oneDayAgo) {
        this.accessCounts.delete(movieId);
        this.lastAccess.delete(movieId);
      }
    }
    
    this.logger.debug('Cleaned up old popularity metrics');
  }

  getStats(): { totalMovies: number; popularMovies: number; topMovie: string | null } {
    const totalMovies = this.accessCounts.size;
    const popularMovies = Array.from(this.accessCounts.values()).filter(count => count >= 10).length;
    const topMovie = this.getPopularMovies(1)[0] || null;
    
    return { totalMovies, popularMovies, topMovie };
  }
}
