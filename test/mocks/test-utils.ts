import { Test, TestingModule } from '@nestjs/testing';

/**
 * Utility function to create a testing module with common providers
 */
export function createTestingModule(providers: any[]): Promise<TestingModule> {
  return Test.createTestingModule({
    providers,
  }).compile();
}

/**
 * Utility function to reset all mocks
 */
export function resetAllMocks() {
  jest.clearAllMocks();
  jest.resetAllMocks();
}

/**
 * Utility function to create a mock repository
 */
export function createMockRepository() {
  return {
    find: jest.fn(),
    findOne: jest.fn(),
    findOneBy: jest.fn(),
    save: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
    remove: jest.fn(),
    count: jest.fn(),
    exists: jest.fn(),
    query: jest.fn(),
  };
}

/**
 * Utility function to create a mock cache service
 */
export function createMockCacheService() {
  return {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    exists: jest.fn(),
    keys: jest.fn(),
    flushall: jest.fn(),
  };
}

/**
 * Utility function to create a mock HTTP client
 */
export function createMockHttpClient() {
  return {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
    patch: jest.fn(),
  };
}
