export const CACHE_CONFIG = {
  PAGE_TTL: 60 * 30 * 1000,
  DETAIL_TTL: 60 * 60 * 4 * 1000,
  ALL_TTL: 60 * 60 * 2 * 1000,
  DEFAULT_TTL: 60 * 60 * 4 * 1000,
} as const;

export const SWAPI_CONFIG = {
  BASE_URL: 'https://www.swapi.tech/api',
  TIMEOUT: 15000,
  HEALTH_CHECK_ENDPOINT: '/films',
} as const;
