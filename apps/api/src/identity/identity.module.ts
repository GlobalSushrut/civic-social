import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { IdentityController } from './identity.controller';
import { IdentityService } from './identity.service';
import { MasterIdentityService } from './master-identity.service';
import { CredentialService } from './credential.service';
import { SignedGuard } from './signed.guard';
import { UserEntity } from '../entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UserEntity])],
  controllers: [IdentityController],
  providers: [IdentityService, MasterIdentityService, CredentialService, SignedGuard],
  exports: [IdentityService, MasterIdentityService, CredentialService, SignedGuard],
})
export class IdentityModule {}
