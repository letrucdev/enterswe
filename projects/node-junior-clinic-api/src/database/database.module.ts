import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import type { Env } from '../config/env.ts';
import { CreateClinicTables1767225600000 } from './migrations/1767225600000-create-clinic-tables.ts';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        type: 'postgres',
        url: config.get('DATABASE_URL', { infer: true }),
        // Every module lists its own entities with forFeature().
        autoLoadEntities: true,
        migrations: [CreateClinicTables1767225600000],
        migrationsRun: true,
        synchronize: false,
        // BIGINT ids as numbers instead of text.
        parseInt8: true,
      }),
    }),
  ],
})
export class DatabaseModule {}
