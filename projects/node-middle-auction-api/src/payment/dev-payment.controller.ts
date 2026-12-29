import { Public } from '@nestjs/authentication';
import { Controller, Get, Header, NotFoundException, Param, Post } from '@nestjs/common';
import { FakePaymentGateway, PaymentGateway } from './payment-gateway.ts';
import { Payments } from './payments.ts';

/** Stands in for the page of a payment gateway. Only exists with AUCTION_FAKE_PAYMENTS=true. */
@Public()
@Controller('dev/payments')
export class DevPaymentController {
  constructor(
    private readonly gateway: PaymentGateway,
    private readonly payments: Payments,
  ) {}

  @Get(':ref')
  @Header('Content-Type', 'text/html; charset=utf-8')
  async show(@Param('ref') ref: string): Promise<string> {
    this.requireFake();
    const { amount } = await this.payments.findByRef(ref);
    return page(`<p>Amount: ${amount.toLocaleString('en-US')} VND</p><form method="post"><button>Pay</button></form>`);
  }

  @Post(':ref')
  @Header('Content-Type', 'text/html; charset=utf-8')
  async pay(@Param('ref') ref: string): Promise<string> {
    this.requireFake();
    const { providerRef, amount } = await this.payments.findByRef(ref);
    await this.payments.confirm({ id: `dev-${providerRef}`, paymentRef: providerRef, status: 'SUCCEEDED', amount });
    return page('<p>Paid. You can close this page.</p>');
  }

  private requireFake(): void {
    if (!(this.gateway instanceof FakePaymentGateway)) {
      throw new NotFoundException();
    }
  }
}

const page = (body: string) =>
  `<!doctype html><html lang="en"><meta charset="utf-8"><title>Fake payment gateway</title><h1>Fake payment gateway</h1>${body}</html>`;
