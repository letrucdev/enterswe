import 'reflect-metadata';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Logger } from 'nestjs-pino';
import { AppModule } from './app.module.ts';
import type { Env } from './config/env.ts';
import { APP_OPTIONS, startApp } from './start-app.ts';

const app = await NestFactory.create<NestExpressApplication>(AppModule, { ...APP_OPTIONS, bufferLogs: true });
app.useLogger(app.get(Logger));
// On SIGTERM: finish the running requests and messages, then close the connections.
app.enableShutdownHooks();
await startApp(app, app.get<ConfigService<Env, true>>(ConfigService).get('PORT', { infer: true }));
