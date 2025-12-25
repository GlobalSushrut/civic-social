import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

/**
 * JWT Service for token generation and validation
 * Tasks 26-30: Authentication Implementation
 */
@Injectable()
export class JwtService {
  private readonly secret: string;
  private readonly accessTokenExpiry: number = 15 * 60; // 15 minutes
  private readonly refreshTokenExpiry: number = 7 * 24 * 60 * 60; // 7 days

  constructor(private configService: ConfigService) {
    this.secret = this.configService.get<string>('JWT_SECRET') || 
      crypto.randomBytes(32).toString('hex');
  }

  /**
   * Task 26: Generate JWT access token
   */
  generateAccessToken(payload: {
    profileId: string;
    address: string;
    verificationLevel?: string;
  }): string {
    const header = {
      alg: 'HS256',
      typ: 'JWT',
    };

    const now = Math.floor(Date.now() / 1000);
    const tokenPayload = {
      ...payload,
      iat: now,
      exp: now + this.accessTokenExpiry,
      type: 'access',
    };

    return this.createToken(header, tokenPayload);
  }

  /**
   * Task 28: Generate JWT refresh token
   */
  generateRefreshToken(payload: {
    profileId: string;
    address: string;
  }): string {
    const header = {
      alg: 'HS256',
      typ: 'JWT',
    };

    const now = Math.floor(Date.now() / 1000);
    const tokenPayload = {
      ...payload,
      iat: now,
      exp: now + this.refreshTokenExpiry,
      type: 'refresh',
    };

    return this.createToken(header, tokenPayload);
  }

  /**
   * Task 27: Validate and decode JWT token
   */
  validateToken(token: string): {
    valid: boolean;
    payload?: any;
    error?: string;
  } {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return { valid: false, error: 'Invalid token format' };
      }

      const [headerB64, payloadB64, signatureB64] = parts;

      // Verify signature
      const expectedSignature = this.sign(`${headerB64}.${payloadB64}`);
      if (signatureB64 !== expectedSignature) {
        return { valid: false, error: 'Invalid signature' };
      }

      // Decode payload
      const payload = JSON.parse(
        Buffer.from(payloadB64, 'base64url').toString('utf8'),
      );

      // Check expiration
      const now = Math.floor(Date.now() / 1000);
      if (payload.exp && payload.exp < now) {
        return { valid: false, error: 'Token expired' };
      }

      return { valid: true, payload };
    } catch (error) {
      return { valid: false, error: 'Token validation failed' };
    }
  }

  /**
   * Refresh access token using refresh token
   */
  refreshAccessToken(refreshToken: string): {
    success: boolean;
    accessToken?: string;
    error?: string;
  } {
    const validation = this.validateToken(refreshToken);

    if (!validation.valid) {
      return { success: false, error: validation.error };
    }

    if (validation.payload?.type !== 'refresh') {
      return { success: false, error: 'Invalid token type' };
    }

    const accessToken = this.generateAccessToken({
      profileId: validation.payload.profileId,
      address: validation.payload.address,
      verificationLevel: validation.payload.verificationLevel,
    });

    return { success: true, accessToken };
  }

  /**
   * Create JWT token
   */
  private createToken(header: any, payload: any): string {
    const headerB64 = Buffer.from(JSON.stringify(header)).toString('base64url');
    const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');

    const signature = this.sign(`${headerB64}.${payloadB64}`);

    return `${headerB64}.${payloadB64}.${signature}`;
  }

  /**
   * Sign data with HMAC-SHA256
   */
  private sign(data: string): string {
    const hmac = crypto.createHmac('sha256', this.secret);
    hmac.update(data);
    return hmac.digest('base64url');
  }

  /**
   * Decode token without validation (for debugging)
   */
  decodeToken(token: string): any {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) {
        return null;
      }

      const payload = JSON.parse(
        Buffer.from(parts[1], 'base64url').toString('utf8'),
      );

      return payload;
    } catch (error) {
      return null;
    }
  }
}
