import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IssueDisputeEntity } from '../entities/issue-dispute.entity';
import { IssueDisputeEvidenceEntity } from '../entities/issue-dispute-evidence.entity';
import { IssueDisputeDecisionEntity } from '../entities/issue-dispute-decision.entity';
import { EventLogEntity } from '../entities/event-log.entity';
import { IssueEntity } from '../entities/issue.entity';
import { DisputesService } from './disputes.service';
import { DisputesController } from './disputes.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      IssueDisputeEntity,
      IssueDisputeEvidenceEntity,
      IssueDisputeDecisionEntity,
      EventLogEntity,
      IssueEntity,
    ]),
  ],
  controllers: [DisputesController],
  providers: [DisputesService],
  exports: [DisputesService],
})
export class DisputesModule {}
