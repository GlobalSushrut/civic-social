import { Module } from '@nestjs/common';
import { HanshaController } from './hansha.controller';
import { HanshaService } from './hansha.service';
import { MediationService } from './mediation.service';
import { DisputeService } from './dispute.service';

@Module({
  controllers: [HanshaController],
  providers: [HanshaService, MediationService, DisputeService],
  exports: [HanshaService],
})
export class HanshaModule {}
