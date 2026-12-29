import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { LoginModule } from './login.module.ts';

const app = await NestFactory.create(LoginModule, { logger: false });
await app.listen(3000);
