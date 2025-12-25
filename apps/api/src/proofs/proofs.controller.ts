import { Controller, Get, Param } from '@nestjs/common';

@Controller('proofs')
export class ProofsController {
  @Get('events/:id')
  getEventProof(@Param('id') id: string) {
    return {
      eventId: id,
      checkpoint: 'mock-ckpt-abc123',
      chain: ['prev1', 'prev0'],
      verified: false,
    };
  }
}
