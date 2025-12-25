import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { HealthController } from './health.controller';
import { rateLimitConfig } from './security/rate-limit.config';

// Existing modules
import { IdentityModule } from './identity/identity.module';
import { GroupsModule } from './groups/groups.module';
import { IssuesModule } from './issues/issues.module';
import { EoModule } from './eo/eo.module';
import { ProofsModule } from './proofs/proofs.module';
import { StorageModule } from './storage/storage.module';
import { DristiModule } from './dristi/dristi.module';

// New Phase 1 modules
import { AuthModule } from './auth/auth.module';
import { ProfileModule } from './profile/profile.module';
import { MarketplaceModule } from './marketplace/marketplace.module';
import { InMailModule } from './inmail/inmail.module';
import { UploadModule } from './upload/upload.module';
import { ReputationKernelModule } from './reputation-kernel/reputation-kernel.module';
import { ModerationModule } from './moderation/moderation.module';
import { LocationModule } from './location/location.module';
import { DisputesModule } from './disputes/disputes.module';

// Existing entities
import { UserEntity } from './entities/user.entity';
import { GroupEntity } from './entities/group.entity';
import { GroupMemberEntity } from './entities/group-member.entity';
import { GroupCategoryEntity } from './entities/group-category.entity';
import { IssueEntity } from './entities/issue.entity';
import { EoEntity } from './entities/eo.entity';
import { EventLogEntity } from './entities/event-log.entity';
import { CheckpointEntity } from './entities/checkpoint.entity';

// New Phase 1 entities
import { ProfileEntity } from './entities/profile.entity';
import { MarketplaceListingEntity } from './entities/marketplace-listing.entity';
import { InMailThreadEntity } from './entities/inmail-thread.entity';
import { InMailMessageEntity } from './entities/inmail-message.entity';
import { EventEntity } from './entities/event.entity';
import { MediaUploadEntity } from './entities/media-upload.entity';
import { UserLocationEntity } from './entities/user-location.entity';
import { IssueDisputeEntity } from './entities/issue-dispute.entity';
import { IssueDisputeEvidenceEntity } from './entities/issue-dispute-evidence.entity';
import { IssueDisputeDecisionEntity } from './entities/issue-dispute-decision.entity';

// Reputation Kernel entities
import { AdminReputationEntity } from './reputation-kernel/entities/admin-reputation.entity';
import { GroupReputationEntity } from './reputation-kernel/entities/group-reputation.entity';
import { ReputationEventEntity } from './reputation-kernel/entities/reputation-event.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot([{
      ttl: 60000,
      limit: 100,
    }]),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        host: config.get<string>('POSTGRES_HOST', 'localhost'),
        port: config.get<number>('POSTGRES_PORT', 5433),
        username: config.get<string>('POSTGRES_USER', 'civic'),
        password: config.get<string>('POSTGRES_PASSWORD', 'civic'),
        database: config.get<string>('POSTGRES_DB', 'civic'),
        migrations: [__dirname + '/migrations/*{.ts,.js}'],
        migrationsRun:
          config.get<string>('MIGRATIONS_RUN') === 'true'
            ? true
            : config.get<string>('MIGRATIONS_RUN') === 'false'
              ? false
              : config.get('NODE_ENV') === 'production',
        entities: [
          // Existing entities
          UserEntity,
          GroupEntity,
          GroupMemberEntity,
          GroupCategoryEntity,
          IssueEntity,
          EoEntity,
          EventLogEntity,
          CheckpointEntity,
          // New Phase 1 entities
          ProfileEntity,
          MarketplaceListingEntity,
          InMailThreadEntity,
          InMailMessageEntity,
          EventEntity,
          MediaUploadEntity,
          UserLocationEntity,
          IssueDisputeEntity,
          IssueDisputeEvidenceEntity,
          IssueDisputeDecisionEntity,
          // Reputation Kernel entities
          AdminReputationEntity,
          GroupReputationEntity,
          ReputationEventEntity,
        ],
        synchronize: config.get('NODE_ENV') !== 'production',
        logging: config.get('NODE_ENV') !== 'production',
      }),
    }),
    // Existing modules
    IdentityModule,
    GroupsModule,
    IssuesModule,
    EoModule,
    ProofsModule,
    StorageModule,
    DristiModule,
    // New Phase 1 modules
    AuthModule,
    ProfileModule,
    MarketplaceModule,
    InMailModule,
    UploadModule,
    // Reputation Kernel and Moderation
    ReputationKernelModule,
    ModerationModule,
    LocationModule,
    DisputesModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
