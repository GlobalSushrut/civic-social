import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InMailController } from './inmail.controller';
import { InMailService } from './inmail.service';
import { InMailThreadEntity } from '../entities/inmail-thread.entity';
import { InMailMessageEntity } from '../entities/inmail-message.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([InMailThreadEntity, InMailMessageEntity]),
    AuthModule,
  ],
  controllers: [InMailController],
  providers: [InMailService],
  exports: [InMailService],
})
export class InMailModule {}
