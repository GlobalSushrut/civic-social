import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ReputationDimensionEntity } from '../entities/reputation-dimension.entity';
import { ReputationContextEntity } from '../entities/reputation-context.entity';
import { defaultDimensions } from '../seeds/default-dimensions';
import { defaultContexts } from '../seeds/default-contexts';

/**
 * Service for seeding default reputation dimensions and contexts
 */
@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(ReputationDimensionEntity)
    private dimensionRepo: Repository<ReputationDimensionEntity>,
    
    @InjectRepository(ReputationContextEntity)
    private contextRepo: Repository<ReputationContextEntity>,
  ) {}

  /**
   * Initialize seed data when the module starts
   */
  async onModuleInit() {
    await this.seedDimensions();
    await this.seedContexts();
  }

  /**
   * Seed default dimensions if they don't exist
   */
  async seedDimensions() {
    this.logger.log('Checking for default dimensions...');
    
    // Count existing dimensions
    const count = await this.dimensionRepo.count();
    
    if (count === 0) {
      this.logger.log('No dimensions found. Seeding default dimensions...');
      
      // Create all dimensions
      for (const dimensionData of defaultDimensions) {
        try {
          const dimension = this.dimensionRepo.create(dimensionData);
          await this.dimensionRepo.save(dimension);
          this.logger.log(`Created dimension: ${dimensionData.code}`);
        } catch (error) {
          this.logger.error(`Failed to create dimension ${dimensionData.code}: ${error.message}`);
        }
      }
      
      this.logger.log(`Seeded ${defaultDimensions.length} default dimensions`);
    } else {
      this.logger.log(`Found ${count} existing dimensions. Skipping seed.`);
    }
  }

  /**
   * Seed default contexts if they don't exist
   */
  async seedContexts() {
    this.logger.log('Checking for default contexts...');
    
    // Count existing contexts
    const count = await this.contextRepo.count();
    
    if (count === 0) {
      this.logger.log('No contexts found. Seeding default contexts...');
      
      // First, create the global context
      const globalContext = defaultContexts.find(c => c.code === 'global');
      let globalContextEntity: ReputationContextEntity;
      
      if (globalContext) {
        try {
          globalContextEntity = this.contextRepo.create(globalContext);
          globalContextEntity = await this.contextRepo.save(globalContextEntity);
          this.logger.log(`Created global context: ${globalContext.code}`);
        } catch (error) {
          this.logger.error(`Failed to create global context: ${error.message}`);
          return; // Stop if we can't create the global context
        }
      } else {
        this.logger.error('Global context not found in default contexts');
        return;
      }
      
      // Create domain contexts with global as parent
      const domainContexts = defaultContexts.filter(c => c.contextType === 'domain');
      for (const contextData of domainContexts) {
        try {
          const context = this.contextRepo.create({
            ...contextData,
            parentContextId: globalContextEntity.id
          });
          await this.contextRepo.save(context);
          this.logger.log(`Created domain context: ${contextData.code}`);
        } catch (error) {
          this.logger.error(`Failed to create domain context ${contextData.code}: ${error.message}`);
        }
      }
      
      // Create cultural and regional contexts with global as parent
      const otherContexts = defaultContexts.filter(c => 
        c.contextType === 'cultural' || c.contextType === 'regional'
      );
      for (const contextData of otherContexts) {
        try {
          const context = this.contextRepo.create({
            ...contextData,
            parentContextId: globalContextEntity.id
          });
          await this.contextRepo.save(context);
          this.logger.log(`Created ${contextData.contextType} context: ${contextData.code}`);
        } catch (error) {
          this.logger.error(`Failed to create ${contextData.contextType} context ${contextData.code}: ${error.message}`);
        }
      }
      
      // Create combined contexts with appropriate parents
      const combinedContexts = defaultContexts.filter(c => c.contextType === 'combined');
      for (const contextData of combinedContexts) {
        try {
          // Find appropriate parent based on domain
          const domainCode = contextData.parameters['domain'];
          const parentContext = await this.contextRepo.findOne({ where: { code: domainCode } });
          
          if (!parentContext) {
            this.logger.warn(`Parent context ${domainCode} not found for ${contextData.code}`);
            continue;
          }
          
          const context = this.contextRepo.create({
            ...contextData,
            parentContextId: parentContext.id
          });
          await this.contextRepo.save(context);
          this.logger.log(`Created combined context: ${contextData.code}`);
        } catch (error) {
          this.logger.error(`Failed to create combined context ${contextData.code}: ${error.message}`);
        }
      }
      
      this.logger.log(`Seeded ${defaultContexts.length} default contexts`);
    } else {
      this.logger.log(`Found ${count} existing contexts. Skipping seed.`);
    }
  }
}
