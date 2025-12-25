#!/usr/bin/env node
/**
 * Script to recalculate all reputations
 * 
 * This script should be run periodically (e.g., daily) to ensure that
 * all reputation scores are up-to-date, including time decay of older events.
 * 
 * Usage:
 *   ts-node recalculate-reputations.ts
 */

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../../app.module';
import { ReputationKernelService } from '../reputation-kernel.service';
import { Logger } from '@nestjs/common';

async function bootstrap() {
  const logger = new Logger('ReputationRecalculation');
  logger.log('Starting reputation recalculation...');
  
  try {
    // Create a standalone application
    const app = await NestFactory.createApplicationContext(AppModule);
    
    // Get the reputation kernel service
    const reputationKernelService = app.get(ReputationKernelService);
    
    // Run the recalculation
    logger.log('Recalculating all reputations...');
    await reputationKernelService.recalculateAllReputations();
    
    // Close the application
    await app.close();
    
    logger.log('Reputation recalculation completed successfully.');
  } catch (error) {
    logger.error('Error during reputation recalculation:', error);
    process.exit(1);
  }
}

bootstrap();
