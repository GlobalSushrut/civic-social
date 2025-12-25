import { Module } from '@nestjs/common';
import { EventLogService } from './eventlog.service';

@Module({ providers: [EventLogService], exports: [EventLogService] })
export class EventLogModule {}
