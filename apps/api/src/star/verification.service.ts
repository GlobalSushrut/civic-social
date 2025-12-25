import { Injectable } from '@nestjs/common';

@Injectable()
export class VerificationService {
  async verifyPost(postId: string, authorityId: string) {
    return {
      ok: true,
      postId,
      authorityId,
      verifiedAt: new Date().toISOString(),
    };
  }
}
