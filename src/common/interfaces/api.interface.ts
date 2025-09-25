import { UserRole } from '../enums/user-role.enum';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
  path: string;
  statusCode?: number;
}

export interface PaginatedResponse<T> {
  page: number;
  limit: number;
  total: number;
  pages: number;
  items: T[];
  cache?: boolean;
}

export interface AuthenticatedUser {
  userId: string;
  role: UserRole;
  email?: string;
}

export interface CacheData<T> {
  data: T;
  cache: boolean;
  timestamp?: string;
}

export interface CacheConfig {
  ttl: number;
  key: string;
  type: 'page' | 'detail' | 'all';
}
