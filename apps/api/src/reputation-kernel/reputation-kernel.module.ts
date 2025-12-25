import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminReputationEntity } from './entities/admin-reputation.entity';
import { GroupReputationEntity } from './entities/group-reputation.entity';
import { ReputationEventEntity } from './entities/reputation-event.entity';
import { ReputationDimensionEntity } from './entities/reputation-dimension.entity';
import { EntityDimensionEntity } from './entities/entity-dimension.entity';
import { ReputationContextEntity } from './entities/reputation-context.entity';
import { ReputationKernelService } from './reputation-kernel.service';
import { ReputationKernelController } from './reputation-kernel.controller';
import { DimensionController } from './controllers/dimension.controller';
import { ContextController } from './controllers/context.controller';
import { DimensionService } from './services/dimension.service';
import { ContextService } from './services/context.service';
import { CalculationService } from './services/calculation.service';
import { SeedService } from './services/seed.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      AdminReputationEntity,
      GroupReputationEntity,
      ReputationEventEntity,
      ReputationDimensionEntity,
      EntityDimensionEntity,
      ReputationContextEntity,
    ]),
  ],
  controllers: [
    ReputationKernelController,
    DimensionController,
    ContextController,
  ],
  providers: [
    ReputationKernelService,
    DimensionService,
    ContextService,
    CalculationService,
    SeedService,
  ],
  exports: [
    ReputationKernelService,
    DimensionService,
    ContextService,
    CalculationService,
  ],
})
export class ReputationKernelModule {}
