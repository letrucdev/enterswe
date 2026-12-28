import { PasswordHasher } from '@nestjs/authentication';
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { BusinessError } from '../error/business-error.ts';
import { Account } from './account.entity.ts';
import type { RegisterRequest, StaffRequest } from './account.schemas.ts';
import type { Role } from './role.ts';

export interface AccountResponse {
  id: number;
  email: string;
  fullName: string;
  role: Role;
}

export interface DoctorResponse {
  id: number;
  fullName: string;
}

@Injectable()
export class AccountService {
  constructor(
    @InjectRepository(Account) private readonly accounts: Repository<Account>,
    private readonly passwords: PasswordHasher,
  ) {}

  registerPatient(request: RegisterRequest): Promise<AccountResponse> {
    return this.create(request, 'PATIENT');
  }

  createStaff(request: StaffRequest): Promise<AccountResponse> {
    return this.create(request, request.role);
  }

  doctors(): Promise<DoctorResponse[]> {
    return this.accounts.find({
      select: { id: true, fullName: true },
      where: { role: 'DOCTOR' },
      order: { fullName: 'ASC', id: 'ASC' },
    });
  }

  emailExists(email: string): Promise<boolean> {
    return this.accounts.existsBy({ email });
  }

  findById(id: number): Promise<Account | null> {
    return this.accounts.findOneBy({ id });
  }

  /** The answer is the same for an unknown email and a wrong password, and takes the same time. */
  async findByCredentials(email: string, password: string): Promise<Account | null> {
    const account = await this.accounts
      .createQueryBuilder('account')
      .addSelect('account.passwordHash')
      .where('account.email = :email', { email })
      .getOne();
    const matches = await this.passwords.verify(password, account?.passwordHash);
    return matches ? account : null;
  }

  private async create({ email, password, fullName }: RegisterRequest, role: Role): Promise<AccountResponse> {
    if (await this.emailExists(email)) {
      throw new BusinessError('EMAIL_EXISTS');
    }
    const passwordHash = await this.passwords.hash(password);
    const { id } = await this.accounts.save(this.accounts.create({ email, passwordHash, fullName, role }));
    return { id, email, fullName, role };
  }
}
