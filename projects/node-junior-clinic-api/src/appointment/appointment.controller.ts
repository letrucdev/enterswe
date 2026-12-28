import { CurrentUser } from '@nestjs/authentication';
import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import type { Caller } from '../auth/caller.ts';
import { Roles } from '../auth/roles.guard.ts';
import { IdParam } from '../common/fields.ts';
import type { PageResponse } from '../common/page.ts';
import { AppointmentQuery, BookingRequest, MoveRequest, ResultRequest } from './appointment.schemas.ts';
import { type AppointmentResponse, AppointmentService } from './appointment.service.ts';

@Controller('api/v1/appointments')
export class AppointmentController {
  constructor(private readonly appointments: AppointmentService) {}

  @Post()
  @Roles(['PATIENT'])
  book(
    @CurrentUser() caller: Caller,
    @Body({ schema: BookingRequest }) request: BookingRequest,
  ): Promise<AppointmentResponse> {
    return this.appointments.book(caller, request);
  }

  @Post(':id/cancel')
  @HttpCode(200)
  @Roles(['PATIENT', 'RECEPTIONIST'])
  cancel(@CurrentUser() caller: Caller, @Param('id', { schema: IdParam }) id: number): Promise<AppointmentResponse> {
    return this.appointments.cancel(caller, id);
  }

  @Post(':id/move')
  @HttpCode(200)
  @Roles(['RECEPTIONIST'])
  move(
    @CurrentUser() caller: Caller,
    @Param('id', { schema: IdParam }) id: number,
    @Body({ schema: MoveRequest }) request: MoveRequest,
  ): Promise<AppointmentResponse> {
    return this.appointments.move(caller, id, request);
  }

  @Post(':id/complete')
  @HttpCode(200)
  @Roles(['DOCTOR'])
  complete(
    @CurrentUser() caller: Caller,
    @Param('id', { schema: IdParam }) id: number,
    @Body({ schema: ResultRequest }) request: ResultRequest,
  ): Promise<AppointmentResponse> {
    return this.appointments.complete(caller, id, request);
  }

  @Get(':id')
  get(@CurrentUser() caller: Caller, @Param('id', { schema: IdParam }) id: number): Promise<AppointmentResponse> {
    return this.appointments.get(caller, id);
  }

  @Get()
  search(
    @CurrentUser() caller: Caller,
    @Query({ schema: AppointmentQuery }) query: AppointmentQuery,
  ): Promise<PageResponse<AppointmentResponse>> {
    return this.appointments.search(caller, query);
  }
}
