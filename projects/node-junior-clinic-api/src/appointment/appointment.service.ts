import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { Account } from '../account/account.entity.ts';
import type { Caller } from '../auth/caller.ts';
import { ClinicCalendar } from '../common/clinic-calendar.ts';
import { Clock } from '../common/clock.ts';
import { type PageResponse, toPage } from '../common/page.ts';
import { BusinessError } from '../error/business-error.ts';
import { TimeSlot } from '../slot/time-slot.entity.ts';
import { Appointment, type AppointmentStatus } from './appointment.entity.ts';
import type { AppointmentQuery, BookingRequest, MoveRequest, ResultRequest } from './appointment.schemas.ts';
import { visibleAppointments } from './visible-appointments.ts';

export interface AppointmentResponse {
  id: number;
  status: AppointmentStatus;
  slotId: number;
  startsAt: Date;
  endsAt: Date;
  doctorName: string;
  patientName: string;
  reason: string;
  resultNote: string | null;
}

@Injectable()
export class AppointmentService {
  constructor(
    @InjectRepository(Appointment) private readonly appointments: Repository<Appointment>,
    @InjectRepository(TimeSlot) private readonly slots: Repository<TimeSlot>,
    @InjectRepository(Account) private readonly accounts: Repository<Account>,
    private readonly calendar: ClinicCalendar,
    private readonly clock: Clock,
  ) {}

  // #region book
  async book(patient: Caller, { slotId, reason }: BookingRequest): Promise<AppointmentResponse> {
    const slot = await this.requireBookableSlot(slotId);
    const account = await this.accounts.findOneByOrFail({ id: patient.id });
    return toResponse(await this.appointments.save(Appointment.book(slot, account, reason)));
  }

  /** Gives the common case a clear answer. Two parallel bookings are told apart by the unique index. */
  private async requireBookableSlot(id: number): Promise<TimeSlot> {
    const slot = await this.slots.findOne({ where: { id }, relations: { doctor: true } });
    if (!slot) {
      throw new BusinessError('SLOT_NOT_FOUND');
    }
    if (slot.hasStarted(this.clock.now())) {
      throw new BusinessError('SLOT_STARTED');
    }
    if (await this.appointments.existsBy({ slot: { id }, status: Not('CANCELLED') })) {
      throw new BusinessError('SLOT_TAKEN');
    }
    return slot;
  }
  // #endregion book

  async cancel(caller: Caller, id: number): Promise<AppointmentResponse> {
    const appointment = await this.requireVisible(caller, id);
    if (caller.role === 'RECEPTIONIST') {
      appointment.cancelByReceptionist();
    } else {
      appointment.cancelByPatient(this.clock.now());
    }
    return this.saveUnlessChanged(appointment);
  }

  async move(caller: Caller, id: number, { slotId }: MoveRequest): Promise<AppointmentResponse> {
    const appointment = await this.requireVisible(caller, id);
    // UC-06 checks the appointment before the new slot.
    appointment.requireBooked();
    appointment.moveTo(await this.requireBookableSlot(slotId));
    return this.saveUnlessChanged(appointment);
  }

  async complete(caller: Caller, id: number, { resultNote }: ResultRequest): Promise<AppointmentResponse> {
    const appointment = await this.requireVisible(caller, id);
    appointment.complete(resultNote, this.clock.now());
    return this.saveUnlessChanged(appointment);
  }

  async get(caller: Caller, id: number): Promise<AppointmentResponse> {
    return toResponse(await this.requireVisible(caller, id));
  }

  // #region search
  async search(caller: Caller, query: AppointmentQuery): Promise<PageResponse<AppointmentResponse>> {
    const found = visibleAppointments(this.appointments, caller);
    if (query.status) {
      found.andWhere('appointment.status = :status', { status: query.status });
    }
    if (query.from) {
      found.andWhere('slot.startsAt >= :from', { from: this.calendar.startOf(query.from) });
    }
    if (query.to) {
      found.andWhere('slot.startsAt < :to', { to: this.calendar.startOf(query.to.add({ days: 1 })) });
    }
    // Every join is to one row, so LIMIT counts appointments.
    const [appointments, totalItems] = await found
      .orderBy('slot.startsAt')
      .addOrderBy('appointment.id')
      .offset(query.page * query.size)
      .limit(query.size)
      .getManyAndCount();
    return toPage(appointments.map(toResponse), totalItems, query);
  }
  // #endregion search

  // #region visible
  /** Someone else's appointment gives the same answer as a missing one, so ids cannot be probed. */
  private async requireVisible(caller: Caller, id: number): Promise<Appointment> {
    const appointment = await visibleAppointments(this.appointments, caller)
      .andWhere('appointment.id = :id', { id })
      .getOne();
    if (!appointment) {
      throw new BusinessError('APPOINTMENT_NOT_FOUND');
    }
    return appointment;
  }
  // #endregion visible

  // #region version
  /**
   * TypeORM raises the version on every update but `save()` does not compare it, so a stale copy would win.
   * Here the old version is part of the condition: whoever writes second changes no row.
   */
  private async saveUnlessChanged(appointment: Appointment): Promise<AppointmentResponse> {
    const { id, version, slot, status, resultNote, remindedAt } = appointment;
    const { affected } = await this.appointments.update(
      { id, version },
      { slot: { id: slot.id }, status, resultNote, remindedAt },
    );
    if (affected !== 1) {
      throw new BusinessError('DATA_CONFLICT');
    }
    return toResponse(appointment);
  }
  // #endregion version
}

function toResponse({ id, status, slot, patient, reason, resultNote }: Appointment): AppointmentResponse {
  return {
    id,
    status,
    slotId: slot.id,
    startsAt: slot.startsAt,
    endsAt: slot.endsAt,
    doctorName: slot.doctor.fullName,
    patientName: patient.fullName,
    reason,
    resultNote,
  };
}
