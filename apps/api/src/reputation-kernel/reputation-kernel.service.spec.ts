import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReputationKernelService } from './reputation-kernel.service';
import { AdminReputationEntity } from './entities/admin-reputation.entity';
import { GroupReputationEntity } from './entities/group-reputation.entity';
import { ReputationEventEntity } from './entities/reputation-event.entity';

type MockRepository<T = any> = Partial<Record<keyof Repository<T>, jest.Mock>>;

const createMockRepository = <T = any>(): MockRepository<T> => ({
  findOne: jest.fn(),
  find: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
});

describe('ReputationKernelService', () => {
  let service: ReputationKernelService;
  let adminReputationRepo: MockRepository<AdminReputationEntity>;
  let groupReputationRepo: MockRepository<GroupReputationEntity>;
  let reputationEventRepo: MockRepository<ReputationEventEntity>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ReputationKernelService,
        {
          provide: getRepositoryToken(AdminReputationEntity),
          useValue: createMockRepository(),
        },
        {
          provide: getRepositoryToken(GroupReputationEntity),
          useValue: createMockRepository(),
        },
        {
          provide: getRepositoryToken(ReputationEventEntity),
          useValue: createMockRepository(),
        },
      ],
    }).compile();

    service = module.get<ReputationKernelService>(ReputationKernelService);
    adminReputationRepo = module.get(getRepositoryToken(AdminReputationEntity));
    groupReputationRepo = module.get(getRepositoryToken(GroupReputationEntity));
    reputationEventRepo = module.get(getRepositoryToken(ReputationEventEntity));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getAdminReputation', () => {
    it('should return existing admin reputation', async () => {
      const mockReputation = {
        userId: 'admin1',
        trustScore: 75,
        confidence: 0.8,
        reputationBand: 'A',
      };
      adminReputationRepo.findOne.mockResolvedValue(mockReputation);

      const result = await service.getAdminReputation('admin1');
      expect(result).toEqual(mockReputation);
      expect(adminReputationRepo.findOne).toHaveBeenCalledWith({ where: { userId: 'admin1' } });
    });

    it('should create new admin reputation if not exists', async () => {
      const mockReputation = {
        userId: 'admin2',
        trustScore: 50,
        confidence: 0.1,
        reputationBand: 'B',
      };
      adminReputationRepo.findOne.mockResolvedValue(null);
      adminReputationRepo.save.mockResolvedValue(mockReputation);

      const result = await service.getAdminReputation('admin2');
      expect(result).toEqual(mockReputation);
      expect(adminReputationRepo.save).toHaveBeenCalledWith(expect.objectContaining({
        userId: 'admin2',
        trustScore: 50,
        confidence: 0.1,
      }));
    });
  });

  describe('getGroupReputation', () => {
    it('should return existing group reputation', async () => {
      const mockReputation = {
        groupId: 'group1',
        trustScore: 65,
        confidence: 0.7,
        reputationBand: 'B',
      };
      groupReputationRepo.findOne.mockResolvedValue(mockReputation);

      const result = await service.getGroupReputation('group1');
      expect(result).toEqual(mockReputation);
      expect(groupReputationRepo.findOne).toHaveBeenCalledWith({ where: { groupId: 'group1' } });
    });
  });

  describe('recordEvent', () => {
    it('should record admin reputation event', async () => {
      const eventData = {
        targetType: 'discussion',
        targetId: 'disc1',
        decision: 'approve',
        reason: 'Content meets standards',
      };
      
      reputationEventRepo.save.mockResolvedValue({
        id: 'event1',
        entityType: 'admin',
        entityId: 'admin1',
        eventType: 'decision_made',
        eventData,
        weight: 1.0,
      });
      
      // Mock recalculateAdminReputation to avoid implementation details
      jest.spyOn(service, 'recalculateAdminReputation').mockResolvedValue({} as any);
      
      await service.recordEvent('admin', 'admin1', 'decision_made', eventData);
      
      expect(reputationEventRepo.save).toHaveBeenCalledWith(expect.objectContaining({
        entityType: 'admin',
        entityId: 'admin1',
        eventType: 'decision_made',
        eventData,
        weight: 1.0,
      }));
      
      expect(service.recalculateAdminReputation).toHaveBeenCalledWith('admin1');
    });
  });
});
