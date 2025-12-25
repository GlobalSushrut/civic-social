import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { EoService } from './eo.service';
import { SignedGuard } from '../identity/signed.guard';

@Controller('eo')
export class EoController {
  constructor(private readonly eoService: EoService) {}

  @Post()
  @UseGuards(SignedGuard)
  async create(@Body() body: any) {
    const eo = await this.eoService.create({
      kind: body.kind || 'help',
      title: body.title || 'New report',
      category: body.category || '❓ Other',
      distanceKm: body.distanceKm || 0.5,
      deviceId: body.deviceId,
      requestId: body.requestId,
    });
    return {
      id: eo.id,
      title: eo.title,
      category: eo.category,
      status: eo.status,
      statusText: eo.statusText,
      distanceKm: eo.distanceKm,
      kind: eo.kind,
      confirms: eo.confirms,
      trust: eo.trust,
    };
  }

  @Post(':id/confirm')
  @UseGuards(SignedGuard)
  async confirm(@Param('id') id: string, @Body() body: any) {
    const eo = await this.eoService.confirm(id, body.deviceId);
    if (!eo) return { ok: false, error: 'not_found' };
    return { ok: true, eoId: id, confirms: eo.confirms };
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    const eo = await this.eoService.findById(id);
    if (!eo) return { error: 'not_found' };
    return { ...eo, timeline: ['reported', 'community_check', 'authority_ack'] };
  }
}
