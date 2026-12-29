import 'reflect-metadata';
import { Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DrinkModule } from './drink.controller.ts';
import { PipelineModule } from './pipeline.module.ts';

@Module({ imports: [PipelineModule, DrinkModule] })
class AppModule {}

const app = await NestFactory.create(AppModule, { logger: false });
await app.listen(3000);
