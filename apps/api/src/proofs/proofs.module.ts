import { Module } from '@nestjs/common';
import { ProofsController } from './proofs.controller';

@Module({ controllers: [ProofsController] })
export class ProofsModule {}
