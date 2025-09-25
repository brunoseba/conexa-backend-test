
export interface SwapiFilm {
  uid: string;
  properties: {
    title: string;
    episode_id: number;
    director: string;
    producer: string;
    release_date: string;
    opening_crawl: string;
  };
}

export interface SwapiResponse<T> {
  message: string;
  result: T[];
  total_records?: number;
  total_pages?: number;
}

export interface MovieCreateData {
  title: string;
  episodeId?: number;
  director?: string;
  producer?: string;
  releaseDate?: string;
  openingCrawl?: string;
  swapiId?: string;
}

export interface MovieUpdateData {
  title?: string;
  episodeId?: number;
  director?: string;
  producer?: string;
  releaseDate?: string;
  openingCrawl?: string;
}
