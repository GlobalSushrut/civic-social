import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReputationContextEntity } from '../entities/reputation-context.entity';

/**
 * Service for managing reputation contexts
 */
@Injectable()
export class ContextService {
  private readonly logger = new Logger(ContextService.name);

  constructor(
    @InjectRepository(ReputationContextEntity)
    private contextRepo: Repository<ReputationContextEntity>,
  ) {}

  /**
   * Create a new reputation context
   */
  async createContext(contextData: Partial<ReputationContextEntity>): Promise<ReputationContextEntity> {
    // If there's a parent context, verify it exists
    if (contextData.parentContextId) {
      const parentExists = await this.contextRepo.findOne({ where: { id: contextData.parentContextId } });
      if (!parentExists) {
        throw new NotFoundException(`Parent context with ID ${contextData.parentContextId} not found`);
      }
    }
    
    const context = this.contextRepo.create(contextData);
    return this.contextRepo.save(context);
  }

  /**
   * Get a context by ID
   */
  async getContextById(id: string): Promise<ReputationContextEntity> {
    const context = await this.contextRepo.findOne({ where: { id } });
    if (!context) {
      throw new NotFoundException(`Context with ID ${id} not found`);
    }
    return context;
  }

  /**
   * Get a context by code
   */
  async getContextByCode(code: string): Promise<ReputationContextEntity> {
    const context = await this.contextRepo.findOne({ where: { code } });
    if (!context) {
      throw new NotFoundException(`Context with code ${code} not found`);
    }
    return context;
  }

  /**
   * Get all contexts
   */
  async getAllContexts(filters: {
    contextType?: string;
    parentContextId?: string;
    isActive?: boolean;
    tags?: string[];
  } = {}): Promise<ReputationContextEntity[]> {
    const query = this.contextRepo.createQueryBuilder('context');
    
    if (filters.contextType) {
      query.andWhere('context.contextType = :contextType', { contextType: filters.contextType });
    }
    
    if (filters.parentContextId) {
      query.andWhere('context.parentContextId = :parentContextId', { parentContextId: filters.parentContextId });
    } else if (filters.parentContextId === null) {
      query.andWhere('context.parentContextId IS NULL');
    }
    
    if (filters.isActive !== undefined) {
      query.andWhere('context.isActive = :isActive', { isActive: filters.isActive });
    }
    
    if (filters.tags && filters.tags.length > 0) {
      // For each tag, check if it's in the tags array
      filters.tags.forEach((tag, index) => {
        query.andWhere(`context.tags LIKE :tag${index}`, { [`tag${index}`]: `%${tag}%` });
      });
    }
    
    return query.getMany();
  }

  /**
   * Get context hierarchy (context and all its ancestors)
   */
  async getContextHierarchy(contextId: string): Promise<ReputationContextEntity[]> {
    const result: ReputationContextEntity[] = [];
    let currentContext = await this.getContextById(contextId);
    
    result.push(currentContext);
    
    // Traverse up the hierarchy
    while (currentContext.parentContextId) {
      currentContext = await this.getContextById(currentContext.parentContextId);
      result.push(currentContext);
    }
    
    return result;
  }

  /**
   * Update a context
   */
  async updateContext(id: string, contextData: Partial<ReputationContextEntity>): Promise<ReputationContextEntity> {
    const context = await this.getContextById(id);
    
    // If updating parent context, verify it exists and prevent circular references
    if (contextData.parentContextId && contextData.parentContextId !== context.parentContextId) {
      // Check for circular reference
      if (contextData.parentContextId === id) {
        throw new Error('Context cannot be its own parent');
      }
      
      // Check if parent exists
      const parentExists = await this.contextRepo.findOne({ where: { id: contextData.parentContextId } });
      if (!parentExists) {
        throw new NotFoundException(`Parent context with ID ${contextData.parentContextId} not found`);
      }
      
      // Check for deeper circular references
      const hierarchy = await this.getContextHierarchy(contextData.parentContextId);
      if (hierarchy.some(c => c.id === id)) {
        throw new Error('Circular context hierarchy detected');
      }
    }
    
    Object.assign(context, contextData);
    return this.contextRepo.save(context);
  }

  /**
   * Delete a context
   */
  async deleteContext(id: string): Promise<void> {
    const context = await this.getContextById(id);
    
    // Check if this context has children
    const hasChildren = await this.contextRepo.findOne({ where: { parentContextId: id } });
    if (hasChildren) {
      throw new Error('Cannot delete context with child contexts');
    }
    
    await this.contextRepo.remove(context);
  }

  /**
   * Detect appropriate context based on parameters
   */
  async detectContext(parameters: Record<string, any>): Promise<ReputationContextEntity | null> {
    // Get all active contexts
    const contexts = await this.getAllContexts({ isActive: true });
    
    // Score each context based on how well it matches the parameters
    const scoredContexts = contexts.map(context => {
      let score = 0;
      
      // Check each detection rule
      for (const rule of context.detectionRules) {
        try {
          if (this.evaluateDetectionRule(rule, parameters)) {
            score += rule.weight || 1;
          }
        } catch (error) {
          this.logger.warn(`Error evaluating detection rule for context ${context.code}: ${error.message}`);
        }
      }
      
      return { context, score };
    });
    
    // Sort by score (highest first)
    scoredContexts.sort((a, b) => b.score - a.score);
    
    // Return the highest scoring context, or null if none matched
    return scoredContexts.length > 0 && scoredContexts[0].score > 0
      ? scoredContexts[0].context
      : null;
  }

  /**
   * Evaluate a detection rule against parameters
   */
  private evaluateDetectionRule(rule: any, parameters: Record<string, any>): boolean {
    // Simple rule evaluation logic - can be expanded for more complex rules
    switch (rule.type) {
      case 'equals':
        return parameters[rule.parameter] === rule.value;
        
      case 'contains':
        return Array.isArray(parameters[rule.parameter])
          ? parameters[rule.parameter].includes(rule.value)
          : String(parameters[rule.parameter]).includes(rule.value);
        
      case 'greaterThan':
        return parameters[rule.parameter] > rule.value;
        
      case 'lessThan':
        return parameters[rule.parameter] < rule.value;
        
      case 'exists':
        return parameters[rule.parameter] !== undefined;
        
      case 'geographic':
        // Check if location is within specified region
        if (!parameters.latitude || !parameters.longitude) return false;
        return this.isLocationInRegion(
          parameters.latitude,
          parameters.longitude,
          rule.region
        );
        
      case 'language':
        return parameters.language === rule.language;
        
      case 'regex':
        return new RegExp(rule.pattern).test(String(parameters[rule.parameter]));
        
      case 'custom':
        // For custom rules, the rule should have a function property
        // that can be evaluated (this would be implemented differently in production)
        try {
          // In a real implementation, this would use a safer evaluation method
          return rule.function(parameters);
        } catch (error) {
          return false;
        }
        
      default:
        return false;
    }
  }

  /**
   * Check if a location is within a geographic region
   */
  private isLocationInRegion(latitude: number, longitude: number, region: any): boolean {
    // Simple implementation for rectangular regions
    if (region.type === 'rectangle') {
      return (
        latitude >= region.south &&
        latitude <= region.north &&
        longitude >= region.west &&
        longitude <= region.east
      );
    }
    
    // For circular regions
    if (region.type === 'circle') {
      const distance = this.calculateDistance(
        latitude,
        longitude,
        region.centerLat,
        region.centerLng
      );
      return distance <= region.radiusKm;
    }
    
    return false;
  }

  /**
   * Calculate distance between two points in kilometers
   */
  private calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Radius of the earth in km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const d = R * c; // Distance in km
    return d;
  }

  private deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }
}
