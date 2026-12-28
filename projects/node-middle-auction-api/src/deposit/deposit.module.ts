import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuctionModule } from '../auction/index.ts';
import { PaymentModule } from '../payment/index.ts';
import { DepositController } from './deposit.controller.ts';
import { Deposit } from './deposit.entity.ts';
import { DepositService } from './deposit.service.ts';
import { Deposits } from './deposits.ts';

@Module({
  imports: [AuctionModule, PaymentModule, TypeOrmModule.forFeature([Deposit])],
  controllers: [DepositController],
  providers: [DepositService, Deposits],
  exports: [Deposits],
})
export class DepositModule {}
