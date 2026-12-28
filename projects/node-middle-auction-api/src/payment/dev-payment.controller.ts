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
    return page(`<p>Số tiền: ${amount.toLocaleString('vi-VN')} đồng</p><form method="post"><button>Trả tiền</button></form>`);
  }

  @Post(':ref')
  @Header('Content-Type', 'text/html; charset=utf-8')
  async pay(@Param('ref') ref: string): Promise<string> {
    this.requireFake();
    const { providerRef, amount } = await this.payments.findByRef(ref);
    await this.payments.confirm({ id: `dev-${providerRef}`, paymentRef: providerRef, status: 'SUCCEEDED', amount });
    return page('<p>Đã trả tiền. Bạn đóng trang này được rồi.</p>');
  }

  private requireFake(): void {
    if (!(this.gateway instanceof FakePaymentGateway)) {
      throw new NotFoundException();
    }
  }
}

const page = (body: string) =>
  `<!doctype html><html lang="vi"><meta charset="utf-8"><title>Cổng thanh toán giả</title><h1>Cổng thanh toán giả</h1>${body}</html>`;
