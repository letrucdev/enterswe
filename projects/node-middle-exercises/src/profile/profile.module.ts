import { CurrentUser } from '@nestjs/authentication';
import { Body, Controller, Get, Module, Put } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { z } from 'zod';
import type { Customer } from '../auth/cafe-auth.ts';
import { CustomerProfile } from './customer-profile.entity.ts';
import { ProfileService } from './profile.service.ts';

const ProfileRequest = z.object({ nickname: z.string().trim().min(1).max(80) });

type ProfileRequest = z.infer<typeof ProfileRequest>;

@Controller('profile')
export class ProfileController {
  constructor(private readonly profiles: ProfileService) {}

  @Get()
  show(@CurrentUser() customer: Customer): Promise<CustomerProfile> {
    return this.profiles.findOrCreate(customer);
  }

  @Put()
  rename(
    @CurrentUser() customer: Customer,
    @Body({ schema: ProfileRequest }) { nickname }: ProfileRequest,
  ): Promise<CustomerProfile> {
    return this.profiles.rename(customer, nickname);
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([CustomerProfile])],
  controllers: [ProfileController],
  providers: [ProfileService],
})
export class ProfileModule {}
