import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserLocationEntity } from '../entities/user-location.entity';

@Injectable()
export class LocationRetentionService implements OnModuleInit, OnModuleDestroy {
  private interval: NodeJS.Timeout | undefined;

  constructor(
    @InjectRepository(UserLocationEntity)
    private readonly userLocationRepo: Repository<UserLocationEntity>,
  ) {}

  onModuleInit() {
    const intervalMs = process.env.LOCATION_RETENTION_INTERVAL_MS
      ? Number(process.env.LOCATION_RETENTION_INTERVAL_MS)
      : 10 * 60 * 1000;

    this.interval = setInterval(() => {
      void this.purgeExpired();
    }, intervalMs);

    void this.purgeExpired();
  }

  onModuleDestroy() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = undefined;
    }
  }

  private async purgeExpired(): Promise<void> {
    await this.userLocationRepo
      .createQueryBuilder()
      .delete()
      .from(UserLocationEntity)
      .where('"expiresAt" IS NOT NULL')
      .andWhere('"expiresAt" < NOW()')
      .execute();
  }
}
