import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AccountController } from './account.controller.ts';
import { Account } from './account.entity.ts';
import { AccountService } from './account.service.ts';
import { FirstReceptionist } from './first-receptionist.ts';

@Module({
  imports: [TypeOrmModule.forFeature([Account])],
  controllers: [AccountController],
  providers: [AccountService, FirstReceptionist],
  exports: [AccountService],
})
export class AccountModule {}
