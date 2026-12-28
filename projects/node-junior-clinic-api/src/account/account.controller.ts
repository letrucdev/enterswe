import { Body, Controller, Get, Post } from '@nestjs/common';
import { Roles } from '../auth/roles.guard.ts';
import { StaffRequest } from './account.schemas.ts';
import { AccountService, type AccountResponse, type DoctorResponse } from './account.service.ts';

@Controller('api/v1')
export class AccountController {
  constructor(private readonly accounts: AccountService) {}

  @Post('staff')
  @Roles(['RECEPTIONIST'])
  createStaff(@Body({ schema: StaffRequest }) request: StaffRequest): Promise<AccountResponse> {
    return this.accounts.createStaff(request);
  }

  @Get('doctors')
  doctors(): Promise<DoctorResponse[]> {
    return this.accounts.doctors();
  }
}
