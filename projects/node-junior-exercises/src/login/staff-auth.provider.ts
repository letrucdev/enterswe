import { AuthenticationRegistry, JwtBearerProvider, type JwtClaims } from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import { Accounts, type Staff } from './accounts.ts';

// #region provider
@Injectable()
export class StaffAuth extends JwtBearerProvider<Staff> {
  constructor(
    registry: AuthenticationRegistry,
    private readonly accounts: Accounts,
  ) {
    super();
    registry.registerProvider(this);
  }

  validate({ sub }: JwtClaims): Staff | null {
    return sub ? this.accounts.find(sub) : null;
  }
}
// #endregion provider
