import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository, FindOneOptions } from 'typeorm';
import { DimensionService } from './dimension.service';
import { ReputationDimensionEntity } from '../entities/reputation-dimension.entity';
import { EntityDimensionEntity } from '../entities/entity-dimension.entity';
import { NotFoundException } from '@nestjs/common';

// Mock data
const mockDimensions: ReputationDimensionEntity[] = [
  {
    id: '1',
    code: 'test_dimension',
    name: 'Test Dimension',
    description: 'A test dimension',
    domain: 'test',
    entityType: 'admin',
    formula: 'custom',
    defaultWeight: 1.0,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: true,
    relevantEventTypes: ['test_event'],
    config: {},
    tags: ['test'],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    code: 'another_dimension',
    name: 'Another Dimension',
    description: 'Another test dimension',
    domain: 'test',
    entityType: 'group',
    formula: 'value / total',
    defaultWeight: 0.5,
    minValue: 0,
    maxValue: 100,
    isActive: true,
    isCore: false,
    relevantEventTypes: ['another_event'],
    config: {},
    tags: ['test', 'another'],
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

const mockEntityDimensions: EntityDimensionEntity[] = [
  {
    id: '1',
    entityId: 'entity1',
    entityType: 'admin',
    dimensionId: '1',
    dimension: mockDimensions[0],
    customWeight: 0.8,
    value: 75,
    confidence: 0.9,
    isEnabled: true,
    customConfig: {},
    lastCalculatedAt: new Date(),
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

// Create mock repositories
type MockRepository<T = any> = Partial<Record<keyof Repository<T>, jest.Mock>>;

const createMockRepository = <T>(): MockRepository<T> => ({
  find: jest.fn(),
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
  createQueryBuilder: jest.fn(() => ({
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    leftJoinAndSelect: jest.fn().mockReturnThis(),
    getMany: jest.fn(),
    getOne: jest.fn(),
  })),
  count: jest.fn(),
});

describe('DimensionService', () => {
  let service: DimensionService;
  let dimensionRepo: MockRepository<ReputationDimensionEntity>;
  let entityDimensionRepo: MockRepository<EntityDimensionEntity>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DimensionService,
        {
          provide: getRepositoryToken(ReputationDimensionEntity),
          useValue: createMockRepository<ReputationDimensionEntity>(),
        },
        {
          provide: getRepositoryToken(EntityDimensionEntity),
          useValue: createMockRepository<EntityDimensionEntity>(),
        },
      ],
    }).compile();

    service = module.get<DimensionService>(DimensionService);
    dimensionRepo = module.get(getRepositoryToken(ReputationDimensionEntity));
    entityDimensionRepo = module.get(getRepositoryToken(EntityDimensionEntity));
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getDimensionById', () => {
    it('should return a dimension when it exists', async () => {
      dimensionRepo.findOne.mockResolvedValue(mockDimensions[0]);
      
      const result = await service.getDimensionById('1');
      
      expect(result).toEqual(mockDimensions[0]);
      expect(dimensionRepo.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
    });

    it('should throw NotFoundException when dimension does not exist', async () => {
      dimensionRepo.findOne.mockResolvedValue(null);
      
      await expect(service.getDimensionById('999')).rejects.toThrow(NotFoundException);
      expect(dimensionRepo.findOne).toHaveBeenCalledWith({ where: { id: '999' } });
    });
  });

  describe('getDimensionByCode', () => {
    it('should return a dimension when it exists', async () => {
      dimensionRepo.findOne.mockResolvedValue(mockDimensions[0]);
      
      const result = await service.getDimensionByCode('test_dimension');
      
      expect(result).toEqual(mockDimensions[0]);
      expect(dimensionRepo.findOne).toHaveBeenCalledWith({ where: { code: 'test_dimension' } });
    });

    it('should throw NotFoundException when dimension does not exist', async () => {
      dimensionRepo.findOne.mockResolvedValue(null);
      
      await expect(service.getDimensionByCode('nonexistent')).rejects.toThrow(NotFoundException);
      expect(dimensionRepo.findOne).toHaveBeenCalledWith({ where: { code: 'nonexistent' } });
    });
  });

  describe('getAllDimensions', () => {
    it('should return all dimensions when no filters are provided', async () => {
      const queryBuilder = dimensionRepo.createQueryBuilder();
      queryBuilder.getMany.mockResolvedValue(mockDimensions);
      
      const result = await service.getAllDimensions();
      
      expect(result).toEqual(mockDimensions);
      expect(queryBuilder.getMany).toHaveBeenCalled();
    });

    it('should apply filters when provided', async () => {
      const queryBuilder = dimensionRepo.createQueryBuilder();
      queryBuilder.getMany.mockResolvedValue([mockDimensions[0]]);
      
      const result = await service.getAllDimensions({ domain: 'test', entityType: 'admin' });
      
      expect(result).toEqual([mockDimensions[0]]);
      expect(queryBuilder.andWhere).toHaveBeenCalledTimes(2);
      expect(queryBuilder.getMany).toHaveBeenCalled();
    });
  });

  describe('createDimension', () => {
    it('should create and return a new dimension', async () => {
      const dimensionData = {
        code: 'new_dimension',
        name: 'New Dimension',
        domain: 'test',
        entityType: 'admin' as const,
      };
      
      dimensionRepo.create.mockReturnValue({ ...dimensionData, id: '3' });
      dimensionRepo.save.mockResolvedValue({ ...dimensionData, id: '3' });
      
      const result = await service.createDimension(dimensionData);
      
      expect(result).toEqual({ ...dimensionData, id: '3' });
      expect(dimensionRepo.create).toHaveBeenCalledWith(dimensionData);
      expect(dimensionRepo.save).toHaveBeenCalled();
    });
  });

  describe('updateDimension', () => {
    it('should update and return a dimension', async () => {
      const dimensionData = { name: 'Updated Dimension' };
      const updatedDimension = { ...mockDimensions[0], ...dimensionData };
      
      dimensionRepo.findOne.mockResolvedValue(mockDimensions[0]);
      dimensionRepo.save.mockResolvedValue(updatedDimension);
      
      const result = await service.updateDimension('1', dimensionData);
      
      expect(result).toEqual(updatedDimension);
      expect(dimensionRepo.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(dimensionRepo.save).toHaveBeenCalled();
    });

    it('should throw error when trying to change code of core dimension', async () => {
      const dimensionData = { code: 'new_code' };
      
      dimensionRepo.findOne.mockResolvedValue(mockDimensions[0]); // This is a core dimension
      
      await expect(service.updateDimension('1', dimensionData)).rejects.toThrow();
      expect(dimensionRepo.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(dimensionRepo.save).not.toHaveBeenCalled();
    });
  });

  describe('deleteDimension', () => {
    it('should throw error when trying to delete core dimension', async () => {
      dimensionRepo.findOne.mockResolvedValue(mockDimensions[0]); // This is a core dimension
      
      await expect(service.deleteDimension('1')).rejects.toThrow();
      expect(dimensionRepo.findOne).toHaveBeenCalledWith({ where: { id: '1' } });
      expect(dimensionRepo.remove).not.toHaveBeenCalled();
    });

    it('should delete non-core dimension', async () => {
      dimensionRepo.findOne.mockResolvedValue(mockDimensions[1]); // This is not a core dimension
      
      await service.deleteDimension('2');
      
      expect(dimensionRepo.findOne).toHaveBeenCalledWith({ where: { id: '2' } });
      expect(dimensionRepo.remove).toHaveBeenCalledWith(mockDimensions[1]);
    });
  });

  describe('getEntityDimensions', () => {
    it('should return dimensions for an entity', async () => {
      const queryBuilder = entityDimensionRepo.createQueryBuilder();
      queryBuilder.getMany.mockResolvedValue(mockEntityDimensions);
      
      const result = await service.getEntityDimensions('entity1', 'admin');
      
      expect(result).toEqual(mockEntityDimensions);
      expect(queryBuilder.leftJoinAndSelect).toHaveBeenCalled();
      expect(queryBuilder.where).toHaveBeenCalled();
      expect(queryBuilder.andWhere).toHaveBeenCalledTimes(2);
      expect(queryBuilder.getMany).toHaveBeenCalled();
    });
  });

  describe('updateEntityDimensionValue', () => {
    it('should update dimension value for an entity', async () => {
      const updatedEntityDimension = {
        ...mockEntityDimensions[0],
        value: 85,
        confidence: 0.95,
      };
      
      entityDimensionRepo.findOne.mockResolvedValue(mockEntityDimensions[0]);
      entityDimensionRepo.save.mockResolvedValue(updatedEntityDimension);
      
      const result = await service.updateEntityDimensionValue(
        '1',
        'entity1',
        'admin',
        85,
        0.95
      );
      
      expect(result).toEqual(updatedEntityDimension);
      expect(entityDimensionRepo.findOne).toHaveBeenCalled();
      expect(entityDimensionRepo.save).toHaveBeenCalled();
      expect(result.value).toBe(85);
      expect(result.confidence).toBe(0.95);
      expect(result.lastCalculatedAt).toBeDefined();
    });
  });
});
