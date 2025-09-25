import { Test, TestingModule } from '@nestjs/testing';
import { SyncController } from './sync.controller';
import { SyncService, SyncResult } from './sync.service';

describe('SyncController', () => {
  let controller: SyncController;
  let syncService: jest.Mocked<SyncService>;

  const mockSyncResult: SyncResult = {
    synced: 5,
    total: 6,
    errors: 1,
    duration: 1500,
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [SyncController],
      providers: [
        {
          provide: SyncService,
          useValue: {
            syncNow: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<SyncController>(SyncController);
    syncService = module.get(SyncService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('syncNow', () => {
    it('should trigger manual sync', async () => {
      // Arrange
      syncService.syncNow.mockResolvedValue(mockSyncResult);

      // Act
      const result = await controller.syncNow();

      // Assert
      expect(result).toBe(mockSyncResult);
      expect(syncService.syncNow).toHaveBeenCalled();
    });

    it('should handle sync with different results', async () => {
      // Arrange
      const differentResult: SyncResult = {
        synced: 10,
        total: 10,
        errors: 0,
        duration: 2000,
      };

      syncService.syncNow.mockResolvedValue(differentResult);

      // Act
      const result = await controller.syncNow();

      // Assert
      expect(result).toBe(differentResult);
      expect(syncService.syncNow).toHaveBeenCalled();
    });
  });
});
