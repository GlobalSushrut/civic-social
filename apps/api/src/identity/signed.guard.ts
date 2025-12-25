import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import nacl from 'tweetnacl';
import { IdentityService } from './identity.service';

@Injectable()
export class SignedGuard implements CanActivate {
  constructor(private readonly identity: IdentityService) {}

  canActivate(context: ExecutionContext): boolean {
    const req: any = context.switchToHttp().getRequest();
    const deviceId = req.headers['x-device-id'] as string | undefined;
    const signature = req.headers['x-signature'] as string | undefined;
    const timestamp = req.headers['x-timestamp'] as string | undefined;
    if (!deviceId || !signature || !timestamp) throw new UnauthorizedException('missing_headers');

    const pk = this.identity.getPublicKey(deviceId);
    if (!pk) throw new UnauthorizedException('unknown_device');

    const bodyJson = JSON.stringify(req.body ?? {});
    const msg = Buffer.from(`${timestamp}:${bodyJson}`);
    try {
      const ok = nacl.sign.detached.verify(new Uint8Array(msg), Buffer.from(signature, 'base64'), pk);
      if (!ok) throw new UnauthorizedException('bad_signature');
      return true;
    } catch {
      throw new UnauthorizedException('verify_error');
    }
  }
}
