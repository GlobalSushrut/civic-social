import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IssuesController, IssueController } from './issues.controller';
import { IssuesService } from './issues.service';
import { IssueEntity } from '../entities/issue.entity';
import { GroupMemberEntity } from '../entities/group-member.entity';
import { EventLogEntity } from '../entities/event-log.entity';
import { IdentityModule } from '../identity/identity.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([IssueEntity, GroupMemberEntity, EventLogEntity]),
    IdentityModule,
    AuthModule,
  ],
  controllers: [IssuesController, IssueController],
  providers: [IssuesService],
  exports: [IssuesService],
})
export class IssuesModule {}
