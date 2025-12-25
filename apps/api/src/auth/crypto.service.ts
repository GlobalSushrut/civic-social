import { Injectable } from '@nestjs/common';
import * as bip39 from 'bip39';
import * as nacl from 'tweetnacl';
import * as crypto from 'crypto';

/**
 * Cryptographic Service for BIP39 and Ed25519 operations
 * Tasks 21-25: Non-Custodial Identity Implementation
 */
@Injectable()
export class CryptoService {
  /**
   * Task 21: Generate BIP39 seed phrase (12 or 24 words)
   */
  generateSeedPhrase(wordCount: 12 | 24 = 12): string {
    const strength = wordCount === 12 ? 128 : 256;
    return bip39.generateMnemonic(strength);
  }

  /**
   * Validate BIP39 seed phrase
   */
  validateSeedPhrase(mnemonic: string): boolean {
    return bip39.validateMnemonic(mnemonic);
  }

  /**
   * Task 22: Generate Ed25519 key pair from seed phrase
   */
  generateKeyPairFromSeed(mnemonic: string, derivationPath?: string): {
    publicKey: string;
    secretKey: string;
    address: string;
  } {
    if (!this.validateSeedPhrase(mnemonic)) {
      throw new Error('Invalid seed phrase');
    }

    // Convert mnemonic to seed
    const seed = bip39.mnemonicToSeedSync(mnemonic);

    // Derive key from seed (simple derivation, can be enhanced with BIP32/BIP44)
    const derivedSeed = this.deriveSeed(seed, derivationPath || 'default');

    // Generate Ed25519 key pair
    const keyPair = nacl.sign.keyPair.fromSeed(derivedSeed.slice(0, 32));

    // Convert to hex strings
    const publicKey = Buffer.from(keyPair.publicKey).toString('hex');
    const secretKey = Buffer.from(keyPair.secretKey).toString('hex');

    // Generate address from public key
    const address = this.generateAddress(publicKey);

    return {
      publicKey,
      secretKey,
      address,
    };
  }

  /**
   * Simple seed derivation (can be enhanced with BIP32/BIP44)
   */
  private deriveSeed(seed: Buffer, path: string): Buffer {
    const hash = crypto.createHash('sha256');
    hash.update(seed);
    hash.update(path);
    return hash.digest();
  }

  /**
   * Generate address from public key
   */
  generateAddress(publicKey: string): string {
    const hash = crypto.createHash('sha256');
    hash.update(Buffer.from(publicKey, 'hex'));
    const addressHash = hash.digest('hex');
    return `did:civic:${addressHash.slice(0, 40)}`;
  }

  /**
   * Sign message with Ed25519 private key
   */
  signMessage(message: string, secretKey: string): string {
    const messageBuffer = Buffer.from(message, 'utf8');
    const secretKeyBuffer = Buffer.from(secretKey, 'hex');
    const signature = nacl.sign.detached(messageBuffer, secretKeyBuffer);
    return Buffer.from(signature).toString('hex');
  }

  /**
   * Verify Ed25519 signature
   */
  verifySignature(
    message: string,
    signature: string,
    publicKey: string,
  ): boolean {
    try {
      const messageBuffer = Buffer.from(message, 'utf8');
      const signatureBuffer = Buffer.from(signature, 'hex');
      const publicKeyBuffer = Buffer.from(publicKey, 'hex');

      return nacl.sign.detached.verify(
        messageBuffer,
        signatureBuffer,
        publicKeyBuffer,
      );
    } catch (error) {
      return false;
    }
  }

  /**
   * Generate commitment (hash) for privacy
   */
  generateCommitment(data: string): string {
    const hash = crypto.createHash('sha256');
    hash.update(data);
    return hash.digest('hex');
  }

  /**
   * Generate secure random nonce
   */
  generateNonce(): string {
    return crypto.randomBytes(32).toString('hex');
  }

  /**
   * Hash data with SHA-256
   */
  hash(data: string): string {
    return crypto.createHash('sha256').update(data).digest('hex');
  }

  /**
   * Generate time bucket for temporal privacy
   */
  generateTimeBucket(timestamp: Date = new Date()): string {
    const hour = Math.floor(timestamp.getTime() / (1000 * 60 * 60));
    return `tb_${hour}`;
  }

  /**
   * Generate location bucket for spatial privacy (H3 or simple grid)
   */
  generateLocationBucket(lat: number, lon: number, precision: number = 3): string {
    // Simple grid-based bucketing (can be enhanced with H3)
    const latBucket = Math.floor(lat * Math.pow(10, precision));
    const lonBucket = Math.floor(lon * Math.pow(10, precision));
    return `lb_${latBucket}_${lonBucket}`;
  }

  /**
   * Encrypt data with AES-256-GCM
   */
  encrypt(data: string, key: string): {
    encrypted: string;
    iv: string;
    tag: string;
  } {
    const iv = crypto.randomBytes(16);
    const keyBuffer = Buffer.from(key, 'hex');
    const cipher = crypto.createCipheriv('aes-256-gcm', keyBuffer, iv);

    let encrypted = cipher.update(data, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const tag = cipher.getAuthTag();

    return {
      encrypted,
      iv: iv.toString('hex'),
      tag: tag.toString('hex'),
    };
  }

  /**
   * Decrypt data with AES-256-GCM
   */
  decrypt(
    encrypted: string,
    key: string,
    iv: string,
    tag: string,
  ): string {
    const keyBuffer = Buffer.from(key, 'hex');
    const ivBuffer = Buffer.from(iv, 'hex');
    const tagBuffer = Buffer.from(tag, 'hex');

    const decipher = crypto.createDecipheriv('aes-256-gcm', keyBuffer, ivBuffer);
    decipher.setAuthTag(tagBuffer);

    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return decrypted;
  }
}
