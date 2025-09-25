import { UserRole } from '../../src/common/enums/user-role.enum';
import { VALID_UUID, VALID_UUID_2 } from './index';

export const mockAuthResponse = {
  access_token: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
};

export const mockJwtService = {
  signAsync: jest.fn(),
  verifyAsync: jest.fn(),
};

export const mockAppLoggerService = {
  log: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
  debug: jest.fn(),
  verbose: jest.fn(),
  auth: jest.fn(),
  http: jest.fn(),
  database: jest.fn(),
  business: jest.fn(),
  setContext: jest.fn(),
};
