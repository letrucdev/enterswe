import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MenuItem } from '../menu/menu-item.entity.ts';
import { DrinkListController } from './drink-list.controller.ts';
import { StampController } from './stamp.controller.ts';

@Module({
  imports: [TypeOrmModule.forFeature([MenuItem])],
  controllers: [DrinkListController, StampController],
  providers: [{ provide: APP_PIPE, useValue: new StandardSchemaValidationPipe() }],
})
export class ApiBasicsModule {}
