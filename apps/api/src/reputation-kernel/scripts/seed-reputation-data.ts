import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from '../../app.module';
import { DimensionService } from '../services/dimension.service';
import { ContextService } from '../services/context.service';
import { defaultDimensions } from '../seeds/default-dimensions';
import { defaultContexts } from '../seeds/default-contexts';

/**
 * Script to seed the database with default reputation dimensions and contexts
 */
async function bootstrap() {
  const logger = new Logger('SeedReputationData');
  
  try {
    logger.log('Starting reputation data seeding...');
    
    // Create NestJS application
    const app = await NestFactory.createApplicationContext(AppModule);
    
    // Get services
    const dimensionService = app.get(DimensionService);
    const contextService = app.get(ContextService);
    
    // Seed dimensions
    logger.log('Seeding dimensions...');
    for (const dimensionData of defaultDimensions) {
      try {
        await dimensionService.createDimension(dimensionData);
        logger.log(`Created dimension: ${dimensionData.code}`);
      } catch (error) {
        logger.error(`Failed to create dimension ${dimensionData.code}: ${error.message}`);
      }
    }
    
    // Seed global context first
    logger.log('Seeding global context...');
    const globalContext = defaultContexts.find(c => c.code === 'global');
    let globalContextEntity;
    
    if (globalContext) {
      try {
        globalContextEntity = await contextService.createContext(globalContext);
        logger.log(`Created global context: ${globalContext.code}`);
      } catch (error) {
        logger.error(`Failed to create global context: ${error.message}`);
        await app.close();
        return;
      }
    } else {
      logger.error('Global context not found in default contexts');
      await app.close();
      return;
    }
    
    // Seed domain contexts with global as parent
    logger.log('Seeding domain contexts...');
    const domainContexts = defaultContexts.filter(c => c.contextType === 'domain');
    const domainContextMap = new Map();
    
    for (const contextData of domainContexts) {
      try {
        const context = await contextService.createContext({
          ...contextData,
          parentContextId: globalContextEntity.id
        });
        domainContextMap.set(contextData.code, context);
        logger.log(`Created domain context: ${contextData.code}`);
      } catch (error) {
        logger.error(`Failed to create domain context ${contextData.code}: ${error.message}`);
      }
    }
    
    // Seed cultural and regional contexts with global as parent
    logger.log('Seeding cultural and regional contexts...');
    const otherContexts = defaultContexts.filter(c => 
      c.contextType === 'cultural' || c.contextType === 'regional'
    );
    
    for (const contextData of otherContexts) {
      try {
        await contextService.createContext({
          ...contextData,
          parentContextId: globalContextEntity.id
        });
        logger.log(`Created ${contextData.contextType} context: ${contextData.code}`);
      } catch (error) {
        logger.error(`Failed to create ${contextData.contextType} context ${contextData.code}: ${error.message}`);
      }
    }
    
    // Seed combined contexts with appropriate parents
    logger.log('Seeding combined contexts...');
    const combinedContexts = defaultContexts.filter(c => c.contextType === 'combined');
    
    for (const contextData of combinedContexts) {
      try {
        // Find appropriate parent based on domain
        const domainCode = contextData.parameters['domain'];
        const parentContext = domainContextMap.get(domainCode);
        
        if (!parentContext) {
          logger.warn(`Parent context ${domainCode} not found for ${contextData.code}`);
          continue;
        }
        
        await contextService.createContext({
          ...contextData,
          parentContextId: parentContext.id
        });
        logger.log(`Created combined context: ${contextData.code}`);
      } catch (error) {
        logger.error(`Failed to create combined context ${contextData.code}: ${error.message}`);
      }
    }
    
    logger.log('Seeding completed successfully!');
    await app.close();
    
  } catch (error) {
    logger.error(`Seeding failed: ${error.message}`);
    process.exit(1);
  }
}

bootstrap();
