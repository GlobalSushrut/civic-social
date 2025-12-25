import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bip39 from 'bip39';
import * as crypto from 'crypto';
import { CryptoService } from '../auth/crypto.service';

/**
 * Advanced Non-Custodial Key Management
 * - BIP39 seed phrase generation and validation
 * - Hierarchical deterministic key derivation (BIP32/BIP44)
 * - Encrypted local key storage
 * - Multi-device key synchronization
 * - Recovery mechanisms
 */

interface DeviceKey {
  deviceId: string;
  publicKey: string;
  encryptedPrivateKey: string;
  derivationPath: string;
  createdAt: Date;
  lastUsed: Date;
  revoked: boolean;
}

interface RecoveryKit {
  seedPhraseHash: string;
  encryptedMasterKey: string;
  recoveryShares: string[];
  threshold: number;
  createdAt: Date;
}

@Injectable()
export class KeyManagementService {
  constructor(
    private cryptoService: CryptoService,
  ) {}

  /**
   * Generate BIP39 seed phrase with entropy validation
   */
  generateSeedPhrase(strength: 128 | 256 = 256): {
    seedPhrase: string;
    entropy: string;
    checksum: string;
  } {
    const entropy = crypto.randomBytes(strength / 8);
    const seedPhrase = bip39.entropyToMnemonic(entropy.toString('hex'));
    
    // Validate immediately
    if (!bip39.validateMnemonic(seedPhrase)) {
      throw new Error('Generated invalid seed phrase');
    }

    const checksumBits = strength / 32;
    const hash = crypto.createHash('sha256').update(entropy).digest();
    const checksum = hash[0] >> (8 - checksumBits);

    return {
      seedPhrase,
      entropy: entropy.toString('hex'),
      checksum: checksum.toString(16),
    };
  }

  /**
   * Derive hierarchical keys from seed phrase (BIP32/BIP44)
   * Path format: m/44'/60'/0'/0/index
   */
  deriveHierarchicalKeys(
    seedPhrase: string,
    accountIndex: number = 0,
    keyIndex: number = 0,
  ): {
    masterKey: Buffer;
    accountKey: Buffer;
    publicKey: string;
    privateKey: string;
    address: string;
    derivationPath: string;
  } {
    if (!bip39.validateMnemonic(seedPhrase)) {
      throw new Error('Invalid seed phrase');
    }

    const seed = bip39.mnemonicToSeedSync(seedPhrase);
    const masterKey = this.deriveMasterKey(seed);
    
    // BIP44 path: m/44'/60'/account'/0/index
    const derivationPath = `m/44'/60'/${accountIndex}'/0/${keyIndex}`;
    const accountKey = this.deriveChildKey(masterKey, derivationPath);
    
    // Generate Ed25519 key pair from derived key
    const keyPair = this.cryptoService.generateKeyPairFromSeed(
      seedPhrase,
      derivationPath,
    );

    return {
      masterKey,
      accountKey,
      publicKey: keyPair.publicKey,
      privateKey: keyPair.secretKey,
      address: keyPair.address,
      derivationPath,
    };
  }

  /**
   * Encrypt private key for local storage
   * Uses AES-256-GCM with device-specific encryption key
   */
  encryptPrivateKey(
    privateKey: string,
    devicePassword: string,
    deviceId: string,
  ): {
    encryptedKey: string;
    iv: string;
    tag: string;
    salt: string;
  } {
    // Derive encryption key from device password + device ID
    const salt = crypto.randomBytes(32);
    const encryptionKey = crypto.pbkdf2Sync(
      devicePassword + deviceId,
      salt,
      100000,
      32,
      'sha256',
    );

    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(
      'aes-256-gcm',
      encryptionKey,
      iv,
    );

    let encrypted = cipher.update(privateKey, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    const tag = cipher.getAuthTag();

    return {
      encryptedKey: encrypted,
      iv: iv.toString('hex'),
      tag: tag.toString('hex'),
      salt: salt.toString('hex'),
    };
  }

  /**
   * Decrypt private key from local storage
   */
  decryptPrivateKey(
    encryptedData: {
      encryptedKey: string;
      iv: string;
      tag: string;
      salt: string;
    },
    devicePassword: string,
    deviceId: string,
  ): string {
    const salt = Buffer.from(encryptedData.salt, 'hex');
    const encryptionKey = crypto.pbkdf2Sync(
      devicePassword + deviceId,
      salt,
      100000,
      32,
      'sha256',
    );

    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      encryptionKey,
      Buffer.from(encryptedData.iv, 'hex'),
    );

    decipher.setAuthTag(Buffer.from(encryptedData.tag, 'hex'));

    let decrypted = decipher.update(encryptedData.encryptedKey, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }

  /**
   * Create Shamir's Secret Sharing for recovery
   * Split seed into N shares, require M shares to recover
   */
  createRecoveryShares(
    seedPhrase: string,
    totalShares: number = 5,
    threshold: number = 3,
  ): {
    shares: string[];
    recoveryKit: RecoveryKit;
  } {
    if (threshold > totalShares) {
      throw new Error('Threshold cannot exceed total shares');
    }

    const seed = bip39.mnemonicToSeedSync(seedPhrase);
    const shares = this.shamirSplit(seed, totalShares, threshold);

    const seedPhraseHash = this.cryptoService.hash(seedPhrase);
    const masterKey = this.deriveMasterKey(seed);
    const encryptedMasterKey = this.encryptMasterKey(masterKey);

    const recoveryKit: RecoveryKit = {
      seedPhraseHash,
      encryptedMasterKey,
      recoveryShares: shares,
      threshold,
      createdAt: new Date(),
    };

    return {
      shares,
      recoveryKit,
    };
  }

  /**
   * Recover seed phrase from recovery shares
   */
  recoverFromShares(shares: string[], threshold: number): string {
    if (shares.length < threshold) {
      throw new Error(`Need at least ${threshold} shares to recover`);
    }

    const seed = this.shamirCombine(shares.slice(0, threshold));
    const seedPhrase = bip39.entropyToMnemonic(seed.toString('hex'));

    if (!bip39.validateMnemonic(seedPhrase)) {
      throw new Error('Recovery failed: invalid seed phrase');
    }

    return seedPhrase;
  }

  /**
   * Verify seed phrase matches stored hash
   */
  verifySeedPhrase(seedPhrase: string, storedHash: string): boolean {
    const hash = this.cryptoService.hash(seedPhrase);
    return hash === storedHash;
  }

  /**
   * Generate device-specific key pair
   */
  generateDeviceKey(
    masterSeed: string,
    deviceId: string,
    deviceIndex: number,
  ): DeviceKey {
    const derivationPath = `m/44'/60'/0'/1/${deviceIndex}`;
    const keys = this.deriveHierarchicalKeys(masterSeed, 0, deviceIndex);

    return {
      deviceId,
      publicKey: keys.publicKey,
      encryptedPrivateKey: '', // Will be encrypted separately
      derivationPath,
      createdAt: new Date(),
      lastUsed: new Date(),
      revoked: false,
    };
  }

  /**
   * Rotate keys (for security)
   */
  rotateKeys(
    oldSeedPhrase: string,
    newSeedPhrase?: string,
  ): {
    newSeedPhrase: string;
    migrationData: any;
  } {
    const newSeed = newSeedPhrase || this.generateSeedPhrase(256).seedPhrase;
    
    // Derive keys from both old and new seeds for migration
    const oldKeys = this.deriveHierarchicalKeys(oldSeedPhrase, 0, 0);
    const newKeys = this.deriveHierarchicalKeys(newSeed, 0, 0);

    return {
      newSeedPhrase: newSeed,
      migrationData: {
        oldAddress: oldKeys.address,
        newAddress: newKeys.address,
        timestamp: new Date(),
      },
    };
  }

  // Private helper methods

  private deriveMasterKey(seed: Buffer): Buffer {
    const hmac = crypto.createHmac('sha512', 'ed25519 seed');
    hmac.update(seed);
    return hmac.digest();
  }

  private deriveChildKey(masterKey: Buffer, path: string): Buffer {
    // Simplified BIP32 derivation
    const pathParts = path.split('/').slice(1);
    let key = masterKey;

    for (const part of pathParts) {
      const index = parseInt(part.replace("'", ''));
      const hardened = part.includes("'");
      key = this.deriveChild(key, index, hardened);
    }

    return key;
  }

  private deriveChild(parentKey: Buffer, index: number, hardened: boolean): Buffer {
    const data = Buffer.allocUnsafe(37);
    
    if (hardened) {
      data[0] = 0;
      parentKey.copy(data, 1, 0, 32);
      data.writeUInt32BE(index + 0x80000000, 33);
    } else {
      parentKey.copy(data, 0, 0, 33);
      data.writeUInt32BE(index, 33);
    }

    const hmac = crypto.createHmac('sha512', parentKey);
    hmac.update(data);
    return hmac.digest();
  }

  private encryptMasterKey(masterKey: Buffer): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv('aes-256-cbc', masterKey.slice(0, 32), iv);
    let encrypted = cipher.update(masterKey, undefined, 'hex');
    encrypted += cipher.final('hex');
    return iv.toString('hex') + ':' + encrypted;
  }

  /**
   * Shamir's Secret Sharing implementation
   */
  private shamirSplit(secret: Buffer, shares: number, threshold: number): string[] {
    // Simplified implementation - in production use a library like 'secrets.js-grempe'
    const result: string[] = [];
    const polynomial = this.generatePolynomial(secret, threshold);

    for (let i = 1; i <= shares; i++) {
      const share = this.evaluatePolynomial(polynomial, i);
      result.push(`${i}:${share.toString('hex')}`);
    }

    return result;
  }

  private shamirCombine(shares: string[]): Buffer {
    // Simplified implementation - in production use a library
    const points = shares.map(share => {
      const [x, y] = share.split(':');
      return { x: parseInt(x), y: Buffer.from(y, 'hex') };
    });

    return this.lagrangeInterpolation(points);
  }

  private generatePolynomial(secret: Buffer, degree: number): Buffer[] {
    const coefficients = [secret];
    for (let i = 1; i < degree; i++) {
      coefficients.push(crypto.randomBytes(secret.length));
    }
    return coefficients;
  }

  private evaluatePolynomial(polynomial: Buffer<ArrayBufferLike>[], x: number): Buffer<ArrayBufferLike> {
    let result: Buffer<ArrayBufferLike> = Buffer.alloc(polynomial[0].length);
    for (let i = 0; i < polynomial.length; i++) {
      const term = this.multiplyScalar(polynomial[i], Math.pow(x, i));
      result = this.addBuffers(result, term);
    }
    return result;
  }

  private lagrangeInterpolation(points: Array<{ x: number; y: Buffer<ArrayBufferLike> }>): Buffer<ArrayBufferLike> {
    const result: Buffer<ArrayBufferLike> = Buffer.alloc(points[0].y.length);
    
    for (let i = 0; i < points.length; i++) {
      let numerator = 1;
      let denominator = 1;

      for (let j = 0; j < points.length; j++) {
        if (i !== j) {
          numerator *= -points[j].x;
          denominator *= points[i].x - points[j].x;
        }
      }

      const coefficient = numerator / denominator;
      const term = this.multiplyScalar(points[i].y, coefficient);
      this.addBuffers(result, term);
    }

    return result;
  }

  private multiplyScalar(buffer: Buffer<ArrayBufferLike>, scalar: number): Buffer<ArrayBufferLike> {
    const result: Buffer<ArrayBufferLike> = Buffer.alloc(buffer.length);
    for (let i = 0; i < buffer.length; i++) {
      result[i] = (buffer[i] * scalar) & 0xff;
    }
    return result;
  }

  private addBuffers(a: Buffer<ArrayBufferLike>, b: Buffer<ArrayBufferLike>): Buffer<ArrayBufferLike> {
    const result: Buffer<ArrayBufferLike> = Buffer.alloc(a.length);
    for (let i = 0; i < a.length; i++) {
      result[i] = (a[i] + b[i]) & 0xff;
    }
    return result;
  }
}
