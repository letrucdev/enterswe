import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { SpecialModule } from './special.module.ts';

// #region main
const app = await NestFactory.create(SpecialModule);
await app.listen(3000);
// #endregion main
