import { Module } from '@nestjs/common';
import { SurvaController } from './surva.controller';
import { SurvaService } from './surva.service';
import { ApprovalQueueService } from './approval-queue.service';
import { JurisdictionService } from './jurisdiction.service';

@Module({
  controllers: [SurvaController],
  providers: [SurvaService, ApprovalQueueService, JurisdictionService],
  exports: [SurvaService],
})
export class SurvaModule {}
