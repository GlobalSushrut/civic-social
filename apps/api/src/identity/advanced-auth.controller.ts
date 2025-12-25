import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { KeyManagementService } from './key-management.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('auth/advanced')
export class AdvancedAuthController {
  constructor(private readonly keyManagement: KeyManagementService) {}

  /**
   * Generate recovery shares for seed phrase
   */
  @Post('recovery/create')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async createRecoveryShares(
    @Body()
    body: {
      seedPhrase: string;
      totalShares?: number;
      threshold?: number;
    },
  ) {
    const { shares, recoveryKit } = this.keyManagement.createRecoveryShares(
      body.seedPhrase,
      body.totalShares || 5,
      body.threshold || 3,
    );

    return {
      success: true,
      shares,
      recoveryKit: {
        seedPhraseHash: recoveryKit.seedPhraseHash,
        threshold: recoveryKit.threshold,
        createdAt: recoveryKit.createdAt,
      },
      warning: 'Store shares in separate secure locations',
    };
  }

  /**
   * Recover seed phrase from shares
   */
  @Post('recovery/recover')
  @HttpCode(HttpStatus.OK)
  async recoverFromShares(
    @Body()
    body: {
      shares: string[];
      threshold: number;
    },
  ) {
    try {
      const seedPhrase = this.keyManagement.recoverFromShares(
        body.shares,
        body.threshold,
      );

      return {
        success: true,
        seedPhrase,
        message: 'Recovery successful',
      };
    } catch (error) {
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * Derive hierarchical keys
   */
  @Post('keys/derive')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async deriveKeys(
    @Body()
    body: {
      seedPhrase: string;
      accountIndex?: number;
      keyIndex?: number;
    },
  ) {
    const keys = this.keyManagement.deriveHierarchicalKeys(
      body.seedPhrase,
      body.accountIndex || 0,
      body.keyIndex || 0,
    );

    return {
      success: true,
      publicKey: keys.publicKey,
      address: keys.address,
      derivationPath: keys.derivationPath,
    };
  }

  /**
   * Encrypt private key for local storage
   */
  @Post('keys/encrypt')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async encryptKey(
    @Req() req: any,
    @Body()
    body: {
      privateKey: string;
      devicePassword: string;
      deviceId: string;
    },
  ) {
    const encrypted = this.keyManagement.encryptPrivateKey(
      body.privateKey,
      body.devicePassword,
      body.deviceId,
    );

    return {
      success: true,
      encryptedKey: encrypted.encryptedKey,
      iv: encrypted.iv,
      tag: encrypted.tag,
      salt: encrypted.salt,
    };
  }

  /**
   * Decrypt private key
   */
  @Post('keys/decrypt')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async decryptKey(
    @Body()
    body: {
      encryptedKey: string;
      iv: string;
      tag: string;
      salt: string;
      devicePassword: string;
      deviceId: string;
    },
  ) {
    try {
      const privateKey = this.keyManagement.decryptPrivateKey(
        {
          encryptedKey: body.encryptedKey,
          iv: body.iv,
          tag: body.tag,
          salt: body.salt,
        },
        body.devicePassword,
        body.deviceId,
      );

      return {
        success: true,
        privateKey,
      };
    } catch (error) {
      return {
        success: false,
        error: 'Decryption failed',
      };
    }
  }

  /**
   * Rotate keys for security
   */
  @Post('keys/rotate')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async rotateKeys(
    @Body()
    body: {
      oldSeedPhrase: string;
      newSeedPhrase?: string;
    },
  ) {
    const result = this.keyManagement.rotateKeys(
      body.oldSeedPhrase,
      body.newSeedPhrase,
    );

    return {
      success: true,
      newSeedPhrase: result.newSeedPhrase,
      migrationData: result.migrationData,
      message: 'Keys rotated successfully',
    };
  }

  /**
   * Generate device-specific key
   */
  @Post('device/register')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async registerDevice(
    @Req() req: any,
    @Body()
    body: {
      masterSeed: string;
      deviceId: string;
      deviceIndex: number;
    },
  ) {
    const deviceKey = this.keyManagement.generateDeviceKey(
      body.masterSeed,
      body.deviceId,
      body.deviceIndex,
    );

    return {
      success: true,
      deviceKey: {
        deviceId: deviceKey.deviceId,
        publicKey: deviceKey.publicKey,
        derivationPath: deviceKey.derivationPath,
        createdAt: deviceKey.createdAt,
      },
    };
  }
}
