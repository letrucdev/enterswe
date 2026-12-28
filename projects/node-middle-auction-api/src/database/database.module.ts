import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { Env } from '../config/env.ts';
import { CreateAuctionTables1767225600000 } from './migrations/1767225600000-create-auction-tables.ts';
import { CreateOutbox1767225600001 } from './migrations/1767225600001-create-outbox.ts';

const POOL_SIZE = 20;

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        type: 'postgres',
        url: config.get('DATABASE_URL', { infer: true }),
        // Every module lists its own entities with forFeature().
        autoLoadEntities: true,
        migrations: [CreateAuctionTables1767225600000, CreateOutbox1767225600001],
        migrationsRun: true,
        synchronize: false,
        // BIGINT ids and amounts as numbers instead of text. The largest amount is far below 2^53.
        parseInt8: true,
        extra: { max: POOL_SIZE },
      }),
    }),
  ],
})
export class DatabaseModule {}
