import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { Customer } from '../auth/cafe-auth.ts';
import { CustomerProfile } from './customer-profile.entity.ts';

@Injectable()
export class ProfileService {
  constructor(@InjectRepository(CustomerProfile) private readonly profiles: Repository<CustomerProfile>) {}

  /** The first request of a customer creates the profile. The screens send several at once, so one of them wins. */
  async findOrCreate({ id, username }: Customer): Promise<CustomerProfile> {
    const known = await this.profiles.findOneBy({ id });
    if (known) {
      return known;
    }
    await this.profiles.createQueryBuilder().insert().values({ id, nickname: username }).orIgnore().execute();
    return this.profiles.findOneByOrFail({ id });
  }

  async rename(customer: Customer, nickname: string): Promise<CustomerProfile> {
    await this.findOrCreate(customer);
    await this.profiles.update({ id: customer.id }, { nickname });
    return { id: customer.id, nickname };
  }
}
