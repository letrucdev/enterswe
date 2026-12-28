import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LiveModule } from '../live/index.ts';
import { EventConsumer, NoticeController } from './notice.controller.ts';
import { Notice } from './notice.entity.ts';
import { NoticeService } from './notice.service.ts';

@Module({
  imports: [LiveModule, TypeOrmModule.forFeature([Notice])],
  controllers: [NoticeController, EventConsumer],
  providers: [NoticeService],
})
export class NoticeModule {}
