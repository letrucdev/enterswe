import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpClient, HttpClientModule } from '@nestjs/http-client';
import { ResilienceService } from '@nestjs/resilience';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuctionModule } from '../auction/index.ts';
import type { Env } from '../config/env.ts';
import { DevPaymentController } from './dev-payment.controller.ts';
import { FakePaymentGateway, HttpPaymentGateway, PaymentGateway } from './payment-gateway.ts';
import { PaymentSubjects } from './payment-subjects.ts';
import { AdminRefundController, PaymentNotificationController, RefundController } from './payment.controller.ts';
import { Payment } from './payment.entity.ts';
import { Payments } from './payments.ts';
import { Refund } from './refund.entity.ts';
import { Refunds } from './refunds.ts';

@Module({
  imports: [
    AuctionModule,
    TypeOrmModule.forFeature([Payment, Refund]),
    HttpClientModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        baseUrl: config.get('AUCTION_PAYMENT_GATEWAY_URL', { infer: true }),
      }),
    }),
  ],
  controllers: [PaymentNotificationController, RefundController, AdminRefundController, DevPaymentController],
  providers: [
    Payments,
    Refunds,
    PaymentSubjects,
    {
      provide: PaymentGateway,
      inject: [ConfigService, HttpClient, ResilienceService],
      useFactory: (config: ConfigService<Env, true>, http: HttpClient, resilience: ResilienceService) =>
        config.get('AUCTION_FAKE_PAYMENTS', { infer: true })
          ? new FakePaymentGateway(`http://localhost:${config.get('PORT', { infer: true })}`)
          : new HttpPaymentGateway(http, resilience),
    },
  ],
  exports: [Payments, Refunds, PaymentSubjects],
})
export class PaymentModule {}
