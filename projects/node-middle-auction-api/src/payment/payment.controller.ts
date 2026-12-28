import { CurrentUser, Public } from '@nestjs/authentication';
import { Body, Controller, Get, HttpCode, Param, Post, Query, UseGuards } from '@nestjs/common';
import type { Caller } from '../auth/caller.ts';
import { RequireRole } from '../auth/roles.guard.ts';
import { IdParam } from '../common/fields.ts';
import { NewestFirstQuery, type Page } from '../common/page.ts';
import { PaymentNotification, SignatureGuard } from './payment-notification.ts';
import { Payments } from './payments.ts';
import { type RefundResponse, Refunds } from './refunds.ts';

/** Called by the payment gateway. The signature takes the place of a token. */
@Public()
@Controller('api/v1/payment-notifications')
export class PaymentNotificationController {
  constructor(private readonly payments: Payments) {}

  @Post()
  @HttpCode(204)
  @UseGuards(SignatureGuard)
  receive(@Body({ schema: PaymentNotification }) notification: PaymentNotification): Promise<void> {
    return this.payments.confirm(notification);
  }
}

@Controller('api/v1/refunds')
export class RefundController {
  constructor(private readonly refunds: Refunds) {}

  @Get()
  findMine(
    @CurrentUser() caller: Caller,
    @Query({ schema: NewestFirstQuery }) query: NewestFirstQuery,
  ): Promise<Page<RefundResponse>> {
    return this.refunds.findMine(caller, query);
  }
}

@RequireRole('ADMIN')
@Controller('api/v1/admin/refunds')
export class AdminRefundController {
  constructor(private readonly refunds: Refunds) {}

  @Get()
  findFailed(@Query({ schema: NewestFirstQuery }) query: NewestFirstQuery): Promise<Page<RefundResponse>> {
    return this.refunds.findFailed(query);
  }

  @Post(':id/retry')
  @HttpCode(200)
  retry(@Param('id', { schema: IdParam }) id: number): Promise<RefundResponse> {
    return this.refunds.retry(id);
  }
}
