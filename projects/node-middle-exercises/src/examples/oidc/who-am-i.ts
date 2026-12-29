import { CurrentUser } from '@nestjs/authentication';
import { Controller, Get, Module } from '@nestjs/common';
import { CafeAuthModule, type Customer } from '../../auth/cafe-auth.ts';

// #region controller
@Controller('me')
export class WhoAmIController {
  @Get()
  show(@CurrentUser() customer: Customer): Customer {
    return customer;
  }
}
// #endregion controller

@Module({ imports: [CafeAuthModule], controllers: [WhoAmIController] })
export class WhoAmIModule {}
