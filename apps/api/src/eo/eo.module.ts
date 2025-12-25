import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EoController } from './eo.controller';
import { EoService } from './eo.service';
import { EoEntity } from '../entities/eo.entity';
import { EventLogEntity } from '../entities/event-log.entity';
import { IdentityModule } from '../identity/identity.module';
import { AuthModule } from '../auth/auth.module';
import { GroupMemberEntity } from '../entities/group-member.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([EoEntity, EventLogEntity, GroupMemberEntity]),
    IdentityModule,
    AuthModule,
  ],
  controllers: [EoController],
  providers: [EoService],
  exports: [EoService],
})
export class EoModule {}
