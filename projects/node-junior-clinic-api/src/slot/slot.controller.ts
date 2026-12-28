import { CurrentUser } from '@nestjs/authentication';
import { Body, Controller, Delete, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import type { Caller } from '../auth/caller.ts';
import { Roles } from '../auth/roles.guard.ts';
import { IdParam } from '../common/fields.ts';
import { FreeSlotQuery, SlotRequest } from './slot.schemas.ts';
import { type SlotResponse, SlotService } from './slot.service.ts';

@Controller('api/v1/slots')
export class SlotController {
  constructor(private readonly slots: SlotService) {}

  @Post()
  @Roles(['DOCTOR'])
  open(@CurrentUser() caller: Caller, @Body({ schema: SlotRequest }) request: SlotRequest): Promise<SlotResponse> {
    return this.slots.open(caller, request);
  }

  @Delete(':id')
  @HttpCode(204)
  @Roles(['DOCTOR'])
  delete(@CurrentUser() caller: Caller, @Param('id', { schema: IdParam }) id: number): Promise<void> {
    return this.slots.delete(caller, id);
  }

  @Get()
  findFree(@Query({ schema: FreeSlotQuery }) query: FreeSlotQuery): Promise<SlotResponse[]> {
    return this.slots.findFree(query);
  }
}
