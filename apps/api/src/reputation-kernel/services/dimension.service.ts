import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReputationDimensionEntity } from '../entities/reputation-dimension.entity';
import { EntityDimensionEntity } from '../entities/entity-dimension.entity';

/**
 * Service for managing reputation dimensions and entity-dimension relationships
 */
@Injectable()
export class DimensionService {
  private readonly logger = new Logger(DimensionService.name);

  constructor(
    @InjectRepository(ReputationDimensionEntity)
    private dimensionRepo: Repository<ReputationDimensionEntity>,
    
    @InjectRepository(EntityDimensionEntity)
    private entityDimensionRepo: Repository<EntityDimensionEntity>,
  ) {}

  /**
   * Create a new reputation dimension
   */
  async createDimension(dimensionData: Partial<ReputationDimensionEntity>): Promise<ReputationDimensionEntity> {
    const dimension = this.dimensionRepo.create(dimensionData);
    return this.dimensionRepo.save(dimension);
  }

  /**
   * Get a dimension by ID
   */
  async getDimensionById(id: string): Promise<ReputationDimensionEntity> {
    const dimension = await this.dimensionRepo.findOne({ where: { id } });
    if (!dimension) {
      throw new NotFoundException(`Dimension with ID ${id} not found`);
    }
    return dimension;
  }

  /**
   * Get a dimension by code
   */
  async getDimensionByCode(code: string): Promise<ReputationDimensionEntity> {
    const dimension = await this.dimensionRepo.findOne({ where: { code } });
    if (!dimension) {
      throw new NotFoundException(`Dimension with code ${code} not found`);
    }
    return dimension;
  }

  /**
   * Get all dimensions
   */
  async getAllDimensions(filters: {
    domain?: string;
    entityType?: 'admin' | 'group' | 'user' | 'content';
    isActive?: boolean;
    isCore?: boolean;
    tags?: string[];
  } = {}): Promise<ReputationDimensionEntity[]> {
    const query = this.dimensionRepo.createQueryBuilder('dimension');
    
    if (filters.domain) {
      query.andWhere('dimension.domain = :domain', { domain: filters.domain });
    }
    
    if (filters.entityType) {
      query.andWhere('dimension.entityType = :entityType', { entityType: filters.entityType });
    }
    
    if (filters.isActive !== undefined) {
      query.andWhere('dimension.isActive = :isActive', { isActive: filters.isActive });
    }
    
    if (filters.isCore !== undefined) {
      query.andWhere('dimension.isCore = :isCore', { isCore: filters.isCore });
    }
    
    if (filters.tags && filters.tags.length > 0) {
      // For each tag, check if it's in the tags array
      filters.tags.forEach((tag, index) => {
        query.andWhere(`dimension.tags LIKE :tag${index}`, { [`tag${index}`]: `%${tag}%` });
      });
    }
    
    return query.getMany();
  }

  /**
   * Update a dimension
   */
  async updateDimension(id: string, dimensionData: Partial<ReputationDimensionEntity>): Promise<ReputationDimensionEntity> {
    const dimension = await this.getDimensionById(id);
    
    // Don't allow changing the code if it's a core dimension
    if (dimension.isCore && dimensionData.code && dimensionData.code !== dimension.code) {
      throw new Error('Cannot change the code of a core dimension');
    }
    
    Object.assign(dimension, dimensionData);
    return this.dimensionRepo.save(dimension);
  }

  /**
   * Delete a dimension
   */
  async deleteDimension(id: string): Promise<void> {
    const dimension = await this.getDimensionById(id);
    
    // Don't allow deleting core dimensions
    if (dimension.isCore) {
      throw new Error('Cannot delete a core dimension');
    }
    
    await this.dimensionRepo.remove(dimension);
  }

  /**
   * Assign a dimension to an entity with optional custom configuration
   */
  async assignDimensionToEntity(
    dimensionId: string,
    entityId: string,
    entityType: 'admin' | 'group' | 'user' | 'content',
    config: {
      customWeight?: number;
      isEnabled?: boolean;
      customConfig?: Record<string, any>;
    } = {}
  ): Promise<EntityDimensionEntity> {
    // Check if dimension exists
    const dimension = await this.getDimensionById(dimensionId);
    
    // Check if entity type matches dimension's entity type
    if (dimension.entityType !== entityType) {
      throw new Error(`Dimension ${dimension.code} is for ${dimension.entityType} entities, not ${entityType}`);
    }
    
    // Check if assignment already exists
    let entityDimension = await this.entityDimensionRepo.findOne({
      where: {
        dimensionId,
        entityId,
        entityType,
      }
    });
    
    if (entityDimension) {
      // Update existing assignment
      Object.assign(entityDimension, {
        customWeight: config.customWeight !== undefined ? config.customWeight : entityDimension.customWeight,
        isEnabled: config.isEnabled !== undefined ? config.isEnabled : entityDimension.isEnabled,
        customConfig: config.customConfig ? { ...entityDimension.customConfig, ...config.customConfig } : entityDimension.customConfig,
      });
    } else {
      // Create new assignment
      entityDimension = this.entityDimensionRepo.create({
        dimensionId,
        entityId,
        entityType,
        customWeight: config.customWeight,
        isEnabled: config.isEnabled !== undefined ? config.isEnabled : true,
        customConfig: config.customConfig || {},
      });
    }
    
    return this.entityDimensionRepo.save(entityDimension);
  }

  /**
   * Get all dimensions for an entity
   */
  async getEntityDimensions(
    entityId: string,
    entityType: 'admin' | 'group' | 'user' | 'content',
    includeDisabled: boolean = false
  ): Promise<EntityDimensionEntity[]> {
    const query = this.entityDimensionRepo.createQueryBuilder('entityDimension')
      .leftJoinAndSelect('entityDimension.dimension', 'dimension')
      .where('entityDimension.entityId = :entityId', { entityId })
      .andWhere('entityDimension.entityType = :entityType', { entityType });
    
    if (!includeDisabled) {
      query.andWhere('entityDimension.isEnabled = true');
    }
    
    return query.getMany();
  }

  /**
   * Get a specific dimension for an entity
   */
  async getEntityDimension(
    dimensionId: string,
    entityId: string,
    entityType: 'admin' | 'group' | 'user' | 'content'
  ): Promise<EntityDimensionEntity> {
    const entityDimension = await this.entityDimensionRepo.findOne({
      where: {
        dimensionId,
        entityId,
        entityType,
      },
      relations: ['dimension'],
    });
    
    if (!entityDimension) {
      throw new NotFoundException(`Dimension ${dimensionId} not assigned to ${entityType} ${entityId}`);
    }
    
    return entityDimension;
  }

  /**
   * Update dimension value for an entity
   */
  async updateEntityDimensionValue(
    dimensionId: string,
    entityId: string,
    entityType: 'admin' | 'group' | 'user' | 'content',
    value: number,
    confidence: number
  ): Promise<EntityDimensionEntity> {
    const entityDimension = await this.getEntityDimension(dimensionId, entityId, entityType);
    
    entityDimension.value = value;
    entityDimension.confidence = confidence;
    entityDimension.lastCalculatedAt = new Date();
    
    return this.entityDimensionRepo.save(entityDimension);
  }

  /**
   * Remove a dimension from an entity
   */
  async removeDimensionFromEntity(
    dimensionId: string,
    entityId: string,
    entityType: 'admin' | 'group' | 'user' | 'content'
  ): Promise<void> {
    const entityDimension = await this.getEntityDimension(dimensionId, entityId, entityType);
    
    // If it's a core dimension, just disable it instead of removing
    const dimension = await this.getDimensionById(dimensionId);
    if (dimension.isCore) {
      entityDimension.isEnabled = false;
      await this.entityDimensionRepo.save(entityDimension);
    } else {
      await this.entityDimensionRepo.remove(entityDimension);
    }
  }
}
