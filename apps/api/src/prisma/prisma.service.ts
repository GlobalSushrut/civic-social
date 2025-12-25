import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  [key: string]: any;
  $executeRaw: any;
  $queryRaw: any;
  profile: any;
  surva_cell: any;
  eo: any;
  dristi_post: any;

  async onModuleInit() {
  }

  async onModuleDestroy() {
  }
}
