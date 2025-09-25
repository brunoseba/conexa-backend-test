// Jest E2E setup file
import { execSync } from 'child_process';

// Global test setup
beforeAll(async () => {
  // console.log('🚀 Starting E2E tests...'); // Comentado para evitar console.log en producción
  
  // Optional: Start test database if needed
  // execSync('docker-compose -f docker-compose.test.yml up -d', { stdio: 'inherit' });
  
  // Wait for services to be ready
  // await new Promise(resolve => setTimeout(resolve, 5000));
});

afterAll(async () => {
  // console.log('✅ E2E tests completed'); // Comentado para evitar console.log en producción
  
  // Optional: Cleanup test database
  // execSync('docker-compose -f docker-compose.test.yml down', { stdio: 'inherit' });
});

// Global test timeout
jest.setTimeout(30000);
