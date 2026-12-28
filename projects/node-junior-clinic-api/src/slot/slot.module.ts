import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Appointment } from '../appointment/appointment.entity.ts';
import { SlotPolicy } from './slot-policy.ts';
import { SlotController } from './slot.controller.ts';
import { SlotService } from './slot.service.ts';
import { TimeSlot } from './time-slot.entity.ts';

@Module({
  imports: [TypeOrmModule.forFeature([TimeSlot, Appointment])],
  controllers: [SlotController],
  providers: [SlotService, SlotPolicy],
})
export class SlotModule {}
