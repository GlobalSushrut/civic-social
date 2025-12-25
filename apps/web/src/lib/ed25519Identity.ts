import * as bip39 from 'bip39';
import nacl from 'tweetnacl';

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export function generateSeedPhrase(wordCount: 12 | 24 = 12): string {
  const strength = wordCount === 12 ? 128 : 256;
  return bip39.generateMnemonic(strength);
}

export function deriveKeysFromSeedPhrase(seedPhrase: string): {
  seedPhrase: string;
  publicKeyHex: string;
  secretKeyHex: string;
  address: string;
} {
  const mnemonic = seedPhrase.trim();
  if (!bip39.validateMnemonic(mnemonic)) {
    throw new Error('Invalid seed phrase');
  }

  const seed = bip39.mnemonicToSeedSync(mnemonic);
  const keypair = nacl.sign.keyPair.fromSeed(seed.slice(0, 32));

  const publicKeyHex = bytesToHex(keypair.publicKey);
  const secretKeyHex = bytesToHex(keypair.secretKey);

  const address = `did:civic:${publicKeyHex.slice(0, 40)}`;

  return { seedPhrase: mnemonic, publicKeyHex, secretKeyHex, address };
}

export function signHex(message: string, secretKeyHex: string): string {
  const msgBytes = new TextEncoder().encode(message);
  const skBytes = new Uint8Array(secretKeyHex.match(/.{1,2}/g)?.map((b) => parseInt(b, 16)) ?? []);
  const sig = nacl.sign.detached(msgBytes, skBytes);
  return bytesToHex(sig);
}

export function randomNonce(): string {
  return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
}
