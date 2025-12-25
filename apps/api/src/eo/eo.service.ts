import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EoEntity } from '../entities/eo.entity';
import { EventLogEntity } from '../entities/event-log.entity';
import { createHash } from 'crypto';

@Injectable()
export class EoService {
  constructor(
    @InjectRepository(EoEntity) private eoRepo: Repository<EoEntity>,
    @InjectRepository(EventLogEntity) private eventRepo: Repository<EventLogEntity>,
  ) {}

  async create(data: { kind: string; title: string; category: string; distanceKm: number; deviceId?: string; requestId?: string }) {
    const id = `eo_${Date.now()}`;
    const status = data.kind === 'help' ? 'danger' : 'checking';
    const statusText = data.kind === 'help' ? 'Help requested' : 'Under Review';
    
    const eo = this.eoRepo.create({
      id,
      kind: data.kind,
      title: data.title,
      category: data.category,
      distanceKm: data.distanceKm,
      status,
      statusText,
      confirms: 0,
      trust: 'unverified',
      deviceId: data.deviceId,
      requestId: data.requestId,
    });
    
    await this.eoRepo.save(eo);
    await this.appendEvent('eo_create', { eoId: id, ...data }, data.deviceId);
    
    return eo;
  }

  async confirm(eoId: string, deviceId?: string) {
    const eo = await this.eoRepo.findOne({ where: { id: eoId } });
    if (!eo) return null;
    
    eo.confirms += 1;
    await this.eoRepo.save(eo);
    await this.appendEvent('eo_confirm', { eoId }, deviceId);
    
    return eo;
  }

  async findById(id: string) {
    return this.eoRepo.findOne({ where: { id } });
  }

  private async appendEvent(kind: string, payload: any, actor?: string) {
    const prevEvent = await this.eventRepo.findOne({ order: { createdAt: 'DESC' } });
    const prevHash = prevEvent?.eventHash || '0'.repeat(64);
    const payloadJson = JSON.stringify(payload);
    const eventHash = createHash('sha256').update(prevHash + payloadJson).digest('hex');
    
    const event = this.eventRepo.create({
      id: `ev_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      kind,
      payload: payloadJson,
      actor,
      prevEventHash: prevHash,
      eventHash,
    });
    
    await this.eventRepo.save(event);
    return event;
  }
}
