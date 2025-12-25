import { Injectable } from '@nestjs/common';
import { generateMnemonic, mnemonicToSeedSync, validateMnemonic } from 'bip39';
import * as nacl from 'tweetnacl';
import { encodeBase64, decodeBase64 } from 'tweetnacl-util';
import { createHash } from 'crypto';

@Injectable()
export class MasterIdentityService {
  /**
   * Generate a new master identity with seed phrase
   * @param language - Language for seed phrase (default: english)
   * @returns Seed phrase (12 words), master keypair, DID
   */
  generateIdentity(language: string = 'english') {
    // Generate 12-word mnemonic (128 bits entropy)
    const mnemonic = generateMnemonic(128);
    
    // Derive seed from mnemonic
    const seed = mnemonicToSeedSync(mnemonic);
    
    // Generate Ed25519 keypair from seed (first 32 bytes)
    const keypair = nacl.sign.keyPair.fromSeed(seed.slice(0, 32));
    
    // Create DID (Decentralized Identifier)
    const publicKeyBase64 = encodeBase64(keypair.publicKey);
    const did = `did:civic:${publicKeyBase64.slice(0, 32)}`;
    
    return {
      mnemonic: mnemonic.split(' '), // Array of 12 words
      masterPublicKey: encodeBase64(keypair.publicKey),
      masterPrivateKey: encodeBase64(keypair.secretKey), // NEVER send to server!
      did,
    };
  }

  /**
   * Recover identity from seed phrase
   * @param mnemonic - 12-word seed phrase
   * @returns Master keypair and DID
   */
  recoverIdentity(mnemonic: string[]) {
    const mnemonicString = mnemonic.join(' ');
    
    // Validate mnemonic
    if (!validateMnemonic(mnemonicString)) {
      throw new Error('Invalid seed phrase');
    }
    
    // Derive seed
    const seed = mnemonicToSeedSync(mnemonicString);
    
    // Generate keypair
    const keypair = nacl.sign.keyPair.fromSeed(seed.slice(0, 32));
    
    // Create DID
    const publicKeyBase64 = encodeBase64(keypair.publicKey);
    const did = `did:civic:${publicKeyBase64.slice(0, 32)}`;
    
    return {
      masterPublicKey: encodeBase64(keypair.publicKey),
      masterPrivateKey: encodeBase64(keypair.secretKey),
      did,
    };
  }

  /**
   * Derive device-specific keypair from master key
   * @param masterPrivateKey - Master private key (base64)
   * @param deviceId - Device identifier
   * @returns Device-specific keypair
   */
  deriveDeviceKey(masterPrivateKey: string, deviceId: string) {
    const masterKey = decodeBase64(masterPrivateKey);
    
    // Derive device seed by hashing master key + device ID
    const deviceSeed = createHash('sha256')
      .update(Buffer.concat([masterKey, Buffer.from(deviceId)]))
      .digest();
    
    // Generate device keypair
    const keypair = nacl.sign.keyPair.fromSeed(deviceSeed.slice(0, 32));
    
    return {
      devicePublicKey: encodeBase64(keypair.publicKey),
      devicePrivateKey: encodeBase64(keypair.secretKey),
    };
  }

  /**
   * Sign message with private key
   * @param message - Message to sign
   * @param privateKey - Private key (base64)
   * @returns Signature (base64)
   */
  sign(message: string, privateKey: string): string {
    const key = decodeBase64(privateKey);
    const messageBytes = Buffer.from(message, 'utf8');
    const signature = nacl.sign.detached(messageBytes, key);
    return encodeBase64(signature);
  }

  /**
   * Verify signature
   * @param message - Original message
   * @param signature - Signature (base64)
   * @param publicKey - Public key (base64)
   * @returns True if valid
   */
  verify(message: string, signature: string, publicKey: string): boolean {
    const key = decodeBase64(publicKey);
    const sig = decodeBase64(signature);
    const messageBytes = Buffer.from(message, 'utf8');
    return nacl.sign.detached.verify(messageBytes, sig, key);
  }

  /**
   * Hash data (for storing phone/email without plaintext)
   * @param data - Data to hash
   * @returns SHA-256 hash (hex)
   */
  hash(data: string): string {
    return createHash('sha256').update(data).digest('hex');
  }

  /**
   * Generate Shamir's Secret Sharing shares for social recovery
   * @param secret - Secret to split (seed phrase)
   * @param threshold - Minimum shares needed to recover (e.g., 3)
   * @param total - Total shares to generate (e.g., 5)
   * @returns Array of shares
   */
  generateRecoveryShares(secret: string, threshold: number, total: number): string[] {
    // TODO: Implement Shamir's Secret Sharing
    // For now, return placeholder
    // In production, use library like 'secrets.js-grempe'
    return Array(total).fill('').map((_, i) => `share_${i + 1}_placeholder`);
  }

  /**
   * Recover secret from shares
   * @param shares - Array of shares
   * @param threshold - Minimum shares needed
   * @returns Recovered secret
   */
  recoverFromShares(shares: string[], threshold: number): string {
    // TODO: Implement Shamir's Secret Sharing recovery
    // For now, return placeholder
    return 'recovered_secret_placeholder';
  }
}
