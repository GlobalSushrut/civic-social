import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Get,
  Req,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { CryptoService } from './crypto.service';
import { JwtService } from './jwt.service';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

/**
 * Authentication Controller
 * Tasks 36-39: Profile & Authentication APIs
 */
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly cryptoService: CryptoService,
    private readonly jwtService: JwtService,
  ) {}

  /**
   * Task 36: POST /api/auth/register
   * Register new user with seed phrase
   */
  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body()
    body: {
      publicKey: string;
      address: string;
      signature: string;
      displayName?: string;
      jurisdiction?: string;
    },
  ) {
    // Verify signature
    const message = `Register: ${body.address}`;
    const isValid = this.cryptoService.verifySignature(
      message,
      body.signature,
      body.publicKey,
    );

    if (!isValid) {
      return {
        success: false,
        error: 'Invalid signature',
      };
    }

    // Create profile
    const profile = await this.authService.createProfile({
      profileAddress: body.address,
      publicKey: body.publicKey,
      displayName: body.displayName,
      jurisdiction: body.jurisdiction,
    });

    // Generate tokens
    const accessToken = this.jwtService.generateAccessToken({
      profileId: profile.id,
      address: profile.profileAddress,
      verificationLevel: profile.verificationLevel,
    });

    const refreshToken = this.jwtService.generateRefreshToken({
      profileId: profile.id,
      address: profile.profileAddress,
    });

    return {
      success: true,
      profile: {
        id: profile.id,
        address: profile.profileAddress,
        displayName: profile.displayName,
        verificationLevel: profile.verificationLevel,
      },
      tokens: {
        accessToken,
        refreshToken,
      },
    };
  }

  /**
   * Task 37: POST /api/auth/login
   * Login with signature
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body()
    body: {
      address: string;
      publicKey: string;
      signature: string;
      nonce: string;
    },
  ) {
    // Verify signature
    const message = `Login: ${body.address}:${body.nonce}`;
    const isValid = this.cryptoService.verifySignature(
      message,
      body.signature,
      body.publicKey,
    );

    if (!isValid) {
      return {
        success: false,
        error: 'Invalid signature',
      };
    }

    // Get profile
    const profile = await this.authService.getProfileByAddress(body.address);

    if (!profile) {
      return {
        success: false,
        error: 'Profile not found',
      };
    }

    // Update last active
    await this.authService.updateLastActive(profile.id);

    // Generate tokens
    const accessToken = this.jwtService.generateAccessToken({
      profileId: profile.id,
      address: profile.profileAddress,
      verificationLevel: profile.verificationLevel,
    });

    const refreshToken = this.jwtService.generateRefreshToken({
      profileId: profile.id,
      address: profile.profileAddress,
    });

    return {
      success: true,
      profile: {
        id: profile.id,
        address: profile.profileAddress,
        displayName: profile.displayName,
        verificationLevel: profile.verificationLevel,
        avatarUrl: profile.avatarUrl,
      },
      tokens: {
        accessToken,
        refreshToken,
      },
    };
  }

  /**
   * Task 38: POST /api/auth/refresh
   * Refresh access token
   */
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Body() body: { refreshToken: string }) {
    const result = this.jwtService.refreshAccessToken(body.refreshToken);

    if (!result.success) {
      return {
        success: false,
        error: result.error,
      };
    }

    return {
      success: true,
      accessToken: result.accessToken,
    };
  }

  /**
   * Task 30: POST /api/auth/logout
   * Logout (client-side token removal)
   */
  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async logout() {
    // In a non-custodial system, logout is primarily client-side
    // Server can optionally blacklist tokens or revoke sessions
    return {
      success: true,
      message: 'Logged out successfully',
    };
  }

  /**
   * Get current user profile
   */
  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMe(@Req() req: any) {
    const profile = await this.authService.getProfileById(req.user.profileId);

    if (!profile) {
      return {
        success: false,
        error: 'Profile not found',
      };
    }

    return {
      success: true,
      profile: {
        id: profile.id,
        address: profile.profileAddress,
        displayName: profile.displayName,
        bio: profile.bio,
        avatarUrl: profile.avatarUrl,
        coverImageUrl: profile.coverImageUrl,
        location: profile.location,
        website: profile.website,
        verificationLevel: profile.verificationLevel,
        reputationScore: profile.reputationScore,
        trustScore: profile.trustScore,
        createdAt: profile.createdAt,
      },
    };
  }

  /**
   * Generate nonce for login
   */
  @Post('nonce')
  @HttpCode(HttpStatus.OK)
  async getNonce(@Body() body: { address: string }) {
    const nonce = this.cryptoService.generateNonce();

    // Store nonce temporarily (in Redis or memory)
    // For now, just return it
    return {
      success: true,
      nonce,
      expiresIn: 300, // 5 minutes
    };
  }

  /**
   * Generate seed phrase (for new users)
   */
  @Post('generate-seed')
  @HttpCode(HttpStatus.OK)
  async generateSeed(@Body() body: { wordCount?: 12 | 24 }) {
    const seedPhrase = this.cryptoService.generateSeedPhrase(
      body.wordCount || 12,
    );

    return {
      success: true,
      seedPhrase,
      warning:
        'Store this seed phrase securely. It cannot be recovered if lost.',
    };
  }

  /**
   * Derive keys from seed phrase (for recovery)
   */
  @Post('derive-keys')
  @HttpCode(HttpStatus.OK)
  async deriveKeys(@Body() body: { seedPhrase: string; derivationPath?: string }) {
    try {
      const keys = this.cryptoService.generateKeyPairFromSeed(
        body.seedPhrase,
        body.derivationPath,
      );

      return {
        success: true,
        publicKey: keys.publicKey,
        address: keys.address,
        // Never return secretKey in production!
        // secretKey: keys.secretKey,
      };
    } catch (error) {
      return {
        success: false,
        error: 'Invalid seed phrase',
      };
    }
  }
}
