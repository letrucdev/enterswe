import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Appointment } from '../appointment/appointment.entity.ts';
import type { Caller } from '../auth/caller.ts';
import { ClinicCalendar } from '../common/clinic-calendar.ts';
import { Clock } from '../common/clock.ts';
import { BusinessError } from '../error/business-error.ts';
import { SlotPolicy } from './slot-policy.ts';
import type { FreeSlotQuery, SlotRequest } from './slot.schemas.ts';
import { TimeSlot } from './time-slot.entity.ts';

export interface SlotResponse {
  id: number;
  doctorId: number;
  startsAt: Date;
  endsAt: Date;
}

@Injectable()
export class SlotService {
  constructor(
    @InjectRepository(TimeSlot) private readonly slots: Repository<TimeSlot>,
    @InjectRepository(Appointment) private readonly appointments: Repository<Appointment>,
    private readonly policy: SlotPolicy,
    private readonly calendar: ClinicCalendar,
    private readonly clock: Clock,
  ) {}

  /** BR-05 has no check here: only the exclusion constraint can see the slot another request is adding. */
  async open(doctor: Caller, { startsAt, endsAt }: SlotRequest): Promise<SlotResponse> {
    if (!this.policy.allows(startsAt, endsAt)) {
      throw new BusinessError('SLOT_TIME_INVALID');
    }
    const { id } = await this.slots.save(this.slots.create({ doctor: { id: doctor.id }, startsAt, endsAt }));
    return { id, doctorId: doctor.id, startsAt, endsAt };
  }

  async delete(doctor: Caller, id: number): Promise<void> {
    if (!(await this.slots.existsBy({ id, doctor: { id: doctor.id } }))) {
      throw new BusinessError('SLOT_NOT_FOUND');
    }
    // BR-14: cancelled appointments count too.
    if (await this.appointments.existsBy({ slot: { id } })) {
      throw new BusinessError('SLOT_IN_USE');
    }
    await this.slots.delete({ id });
  }

  async findFree({ doctorId, date }: FreeSlotQuery): Promise<SlotResponse[]> {
    const now = this.clock.now();
    const dayStart = this.calendar.startOf(date);
    const slots = await this.slots
      .createQueryBuilder('slot')
      .where('slot.doctor_id = :doctorId', { doctorId })
      .andWhere('slot.startsAt >= :from', { from: dayStart > now ? dayStart : now })
      .andWhere('slot.startsAt < :to', { to: this.calendar.startOf(date.add({ days: 1 })) })
      .andWhere(
        `NOT EXISTS (SELECT 1 FROM appointment a WHERE a.slot_id = slot.id AND a.status <> 'CANCELLED')`,
      )
      .orderBy('slot.startsAt')
      .getMany();
    return slots.map(({ id, startsAt, endsAt }) => ({ id, doctorId, startsAt, endsAt }));
  }
}
