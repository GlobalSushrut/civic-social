import { Module } from '@nestjs/common';
import { DristiController } from './dristi.controller';

@Module({ controllers: [DristiController] })
export class DristiModule {}
