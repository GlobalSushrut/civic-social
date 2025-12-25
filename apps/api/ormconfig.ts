import { DataSource } from 'typeorm';
import { EoEntity } from './src/entities/eo.entity';
import { EventLogEntity } from './src/entities/event-log.entity';
import { CheckpointEntity } from './src/entities/checkpoint.entity';

export default new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT || '5433', 10),
  username: process.env.POSTGRES_USER || 'civic',
  password: process.env.POSTGRES_PASSWORD || 'civic',
  database: process.env.POSTGRES_DB || 'civic',
  entities: [EoEntity, EventLogEntity, CheckpointEntity],
  migrations: ['src/migrations/*.ts'],
  synchronize: false,
  logging: true,
});
