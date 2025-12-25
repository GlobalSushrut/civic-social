import { Module } from '@nestjs/common';
import { GroupManagementService } from './group-management.service';
import { AnalyticsService } from './analytics.service';
import { APIAccessService } from './api-access.service';
import { EnterpriseController } from './enterprise.controller';

@Module({
  controllers: [EnterpriseController],
  providers: [
    GroupManagementService,
    AnalyticsService,
    APIAccessService,
  ],
  exports: [
    GroupManagementService,
    AnalyticsService,
    APIAccessService,
  ],
})
export class EnterpriseModule {}
