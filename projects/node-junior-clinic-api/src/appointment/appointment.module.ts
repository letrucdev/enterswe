import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Account } from '../account/account.entity.ts';
import { TimeSlot } from '../slot/time-slot.entity.ts';
import { AppointmentController } from './appointment.controller.ts';
import { Appointment } from './appointment.entity.ts';
import { AppointmentService } from './appointment.service.ts';

@Module({
  imports: [TypeOrmModule.forFeature([Appointment, TimeSlot, Account])],
  controllers: [AppointmentController],
  providers: [AppointmentService],
})
export class AppointmentModule {}
