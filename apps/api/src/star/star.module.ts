import { Module } from '@nestjs/common';
import { StarController } from './star.controller';
import { StarService } from './star.service';
import { VerificationService } from './verification.service';
import { SignatureService } from './signature.service';

@Module({
  controllers: [StarController],
  providers: [StarService, VerificationService, SignatureService],
  exports: [StarService],
})
export class StarModule {}
