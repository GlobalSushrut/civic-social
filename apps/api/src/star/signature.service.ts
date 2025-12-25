import { Injectable } from '@nestjs/common';
import { createHash } from 'crypto';

@Injectable()
export class SignatureService {
  async signPost(postId: string, privateKey: string) {
    const signature = createHash('sha256')
      .update(`${postId}:${privateKey}`)
      .digest('hex');

    return {
      ok: true,
      postId,
      signature,
      signedAt: new Date().toISOString(),
    };
  }
}
