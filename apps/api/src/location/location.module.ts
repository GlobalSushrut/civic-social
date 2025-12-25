import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EventLogEntity } from '../entities/event-log.entity';
import { GroupEntity } from '../entities/group.entity';
import { IssueEntity } from '../entities/issue.entity';
import { UserLocationEntity } from '../entities/user-location.entity';
import { LocationService } from './location.service';
import { UserLocationService } from './user-location.service';
import { LocationController } from './location.controller';
import { LocationRetentionService } from './location-retention.service';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([EventLogEntity, UserLocationEntity, GroupEntity, IssueEntity])],
  controllers: [LocationController],
  providers: [LocationService, UserLocationService, LocationRetentionService],
  exports: [LocationService, UserLocationService],
})
export class LocationModule {}
