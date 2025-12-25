import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GroupsController } from './groups.controller';
import { GroupsService } from './groups.service';
import { GroupsApiController } from './groups-api.controller';
import { GroupsApiService } from './groups-api.service';
import { GroupEntity } from '../entities/group.entity';
import { GroupMemberEntity } from '../entities/group-member.entity';
import { GroupCategoryEntity } from '../entities/group-category.entity';
import { IdentityModule } from '../identity/identity.module';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([GroupEntity, GroupMemberEntity, GroupCategoryEntity]),
    IdentityModule,
    AuthModule,
  ],
  controllers: [GroupsController, GroupsApiController],
  providers: [GroupsService, GroupsApiService],
  exports: [GroupsService],
})
export class GroupsModule {}
