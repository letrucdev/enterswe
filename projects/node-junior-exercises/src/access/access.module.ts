import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoginModule } from '../login/login.module.ts';
import { OrderSlipController } from './order-slip.controller.ts';
import { OrderSlip } from './order-slip.entity.ts';
import { ReportController } from './report.controller.ts';

@Module({
  // LoginModule brings the global guard that finds out who is calling.
  imports: [LoginModule, TypeOrmModule.forFeature([OrderSlip])],
  controllers: [ReportController, OrderSlipController],
})
export class AccessModule {}
