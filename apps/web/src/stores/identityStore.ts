import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import * as nacl from 'tweetnacl';
import { encodeBase64, decodeBase64 } from 'tweetnacl-util';
import { generateMnemonic, mnemonicToSeedSync, validateMnemonic } from 'bip39';

interface IdentityState {
  did: string | null;
  publicKey: string | null;
  privateKey: string | null;
  mnemonic: string[] | null;
  verificationLevel: string;
  credentials: any;
  
  generateIdentity: () => { mnemonic: string[]; did: string };
  recoverIdentity: (mnemonic: string[]) => void;
  signMessage: (message: string) => string;
  clearIdentity: () => void;
}

export const useIdentityStore = create<IdentityState>()(
  persist(
    (set, get) => ({
      did: null,
      publicKey: null,
      privateKey: null,
      mnemonic: null,
      verificationLevel: 'anonymous',
      credentials: {},

      generateIdentity: () => {
        const mnemonic = generateMnemonic(128);
        const seed = mnemonicToSeedSync(mnemonic);
        const keypair = nacl.sign.keyPair.fromSeed(seed.slice(0, 32));
        
        const publicKeyBase64 = encodeBase64(keypair.publicKey);
        const privateKeyBase64 = encodeBase64(keypair.secretKey);
        const did = `did:civic:${publicKeyBase64.slice(0, 32)}`;
        
        const mnemonicArray = mnemonic.split(' ');
        
        set({
          did,
          publicKey: publicKeyBase64,
          privateKey: privateKeyBase64,
          mnemonic: mnemonicArray,
        });
        
        return { mnemonic: mnemonicArray, did };
      },

      recoverIdentity: (mnemonic: string[]) => {
        const mnemonicString = mnemonic.join(' ');
        
        if (!validateMnemonic(mnemonicString)) {
          throw new Error('Invalid seed phrase');
        }
        
        const seed = mnemonicToSeedSync(mnemonicString);
        const keypair = nacl.sign.keyPair.fromSeed(seed.slice(0, 32));
        
        const publicKeyBase64 = encodeBase64(keypair.publicKey);
        const privateKeyBase64 = encodeBase64(keypair.secretKey);
        const did = `did:civic:${publicKeyBase64.slice(0, 32)}`;
        
        set({
          did,
          publicKey: publicKeyBase64,
          privateKey: privateKeyBase64,
          mnemonic,
        });
      },

      signMessage: (message: string): string => {
        const state = get();
        if (!state.privateKey) throw new Error('No private key');
        
        const key = decodeBase64(state.privateKey);
        const messageBytes = Buffer.from(message, 'utf8');
        const signature = nacl.sign.detached(messageBytes, key);
        return encodeBase64(signature);
      },

      clearIdentity: () => {
        set({
          did: null,
          publicKey: null,
          privateKey: null,
          mnemonic: null,
          verificationLevel: 'anonymous',
          credentials: {},
        });
      },
    }),
    {
      name: 'civic-identity',
      partialize: (state) => ({
        did: state.did,
        publicKey: state.publicKey,
        verificationLevel: state.verificationLevel,
        credentials: state.credentials,
      }),
    }
  )
);
