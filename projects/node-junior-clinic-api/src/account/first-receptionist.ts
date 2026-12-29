import { Injectable, Logger, type OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.ts';
import { AccountService } from './account.service.ts';

/** Someone has to create the first staff account. Set both variables once, then remove them. */
@Injectable()
export class FirstReceptionist implements OnApplicationBootstrap {
  private readonly logger = new Logger(FirstReceptionist.name);

  constructor(
    private readonly accounts: AccountService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    const email = this.config.get('CLINIC_FIRST_RECEPTIONIST_EMAIL', { infer: true });
    const password = this.config.get('CLINIC_FIRST_RECEPTIONIST_PASSWORD', { infer: true });
    if (!email || !password || (await this.accounts.emailExists(email))) {
      return;
    }
    await this.accounts.createStaff({ email, password, fullName: 'Receptionist', role: 'RECEPTIONIST' });
    this.logger.log('Created the first receptionist account');
  }
}
