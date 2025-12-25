import { Body, Controller, Post } from '@nestjs/common';
import { IdentityService } from './identity.service';

@Controller('identity')
export class IdentityController {
  constructor(private readonly ids: IdentityService) {}

  @Post('device/register')
  register(@Body() body: any) {
    const { deviceId, nonce } = this.ids.issueNonce(body?.deviceId);
    return { deviceId, challenge: nonce };
  }

  @Post('device/confirm')
  confirm(@Body() body: any) {
    return this.ids.confirmDevice(body);
  }
}
