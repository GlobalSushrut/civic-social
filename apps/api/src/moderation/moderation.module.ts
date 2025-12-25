import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ModerationService } from './moderation.service';
import { ModerationReputationService } from './moderation-reputation.service';
import { IssueEntity } from '../entities/issue.entity';
import { DiscussionEntity } from '../entities/discussion.entity';
import { UserEntity } from '../entities/user.entity';
import { ReputationKernelModule } from '../reputation-kernel/reputation-kernel.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      IssueEntity,
      DiscussionEntity,
      UserEntity,
    ]),
    ReputationKernelModule,
  ],
  providers: [ModerationService, ModerationReputationService],
  exports: [ModerationService, ModerationReputationService],
})
export class ModerationModule {}
