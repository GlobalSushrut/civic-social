import { Injectable } from '@nestjs/common';
import nacl from 'tweetnacl';
import { createHash } from 'crypto';

export type RegisterBody = { deviceId?: string };
export type ConfirmBody = { deviceId: string; publicKey: string; signature: string };

@Injectable()
export class IdentityService {
  private nonces = new Map<string, string>();
  private deviceKeys = new Map<string, Uint8Array>();
  private processedRequestIds = new Set<string>();

  issueNonce(deviceId?: string) {
    const id = deviceId || `dev_${Date.now()}`;
    const nonce = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
    this.nonces.set(id, nonce);
    return { deviceId: id, nonce };
  }

  confirmDevice(body: ConfirmBody) {
    const { deviceId, publicKey, signature } = body;
    const nonce = this.nonces.get(deviceId);
    if (!nonce) return { ok: false, error: 'nonce_not_found' } as const;
    try {
      const pk = Buffer.from(publicKey, 'base64');
      const sig = Buffer.from(signature, 'base64');
      const ok = nacl.sign.detached.verify(Buffer.from(nonce), new Uint8Array(sig), new Uint8Array(pk));
      if (!ok) return { ok: false, error: 'bad_signature' } as const;
      this.deviceKeys.set(deviceId, new Uint8Array(pk));
      this.nonces.delete(deviceId);
      return { ok: true } as const;
    } catch {
      return { ok: false, error: 'verify_error' } as const;
    }
  }

  getPublicKey(deviceId: string) {
    return this.deviceKeys.get(deviceId);
  }

  bodyHashHex(obj: any) {
    const json = typeof obj === 'string' ? obj : JSON.stringify(obj ?? {});
    return createHash('sha256').update(json).digest('hex');
  }

  isIdempotent(requestId?: string) {
    if (!requestId) return false;
    return this.processedRequestIds.has(requestId);
  }

  markProcessed(requestId?: string) {
    if (requestId) this.processedRequestIds.add(requestId);
  }
}
