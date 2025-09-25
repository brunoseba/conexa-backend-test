import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { AppConfigService } from './config.service';

describe('AppConfigService', () => {
  let service: AppConfigService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppConfigService,
        {
          provide: ConfigService,
          useValue: {
            get: jest.fn((key: string) => {
              const config = {
                'app.env': 'test',
                'app.port': 3000,
                'database.host': 'localhost',
                'database.port': 5432,
                'database.user': 'test',
                'database.password': 'test',
                'database.name': 'test',
                'database.logging': false,
                'auth.jwtSecret': 'test-secret',
                'auth.jwtExpiresIn': '1h',
              };
              return config[key];
            }),
          },
        },
      ],
    }).compile();

    service = module.get<AppConfigService>(AppConfigService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return JWT secret', () => {
    expect(service.jwtSecret).toBe('test-secret');
  });

  it('should return JWT expires in', () => {
    expect(service.jwtExpiresIn).toBe('1h');
  });

  it('should return port', () => {
    expect(service.port).toBe(3000);
  });
});
