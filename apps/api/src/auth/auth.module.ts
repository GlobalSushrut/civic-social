import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { CryptoService } from './crypto.service';
import { JwtService } from './jwt.service';
import { ProfileEntity } from '../entities/profile.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProfileEntity]),
    ConfigModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, CryptoService, JwtService],
  exports: [AuthService, CryptoService, JwtService],
})
export class AuthModule {}
