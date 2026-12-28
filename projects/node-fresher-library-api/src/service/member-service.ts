import type { DataSource } from 'typeorm';
import { Member, type MemberStatus } from '../domain/member.ts';
import { toMemberResponse, type MemberRequest, type MemberResponse } from '../dto/member-dto.ts';
import { BusinessError } from '../error/business-error.ts';

export class MemberService {
  private readonly dataSource: DataSource;

  constructor(dataSource: DataSource) {
    this.dataSource = dataSource;
  }

  async create(request: MemberRequest): Promise<MemberResponse> {
    const members = this.dataSource.getRepository(Member);
    const email = request.email.toLowerCase();
    if (await members.existsBy({ email })) {
      throw new BusinessError('EMAIL_EXISTS');
    }
    return toMemberResponse(await members.save(members.create({ fullName: request.fullName, email })));
  }

  async changeStatus(id: number, status: MemberStatus): Promise<MemberResponse> {
    const member = await this.find(id);
    member.status = status;
    return toMemberResponse(await this.dataSource.getRepository(Member).save(member));
  }

  async get(id: number): Promise<MemberResponse> {
    return toMemberResponse(await this.find(id));
  }

  private async find(id: number): Promise<Member> {
    const member = await this.dataSource.getRepository(Member).findOneBy({ id });
    if (!member) {
      throw new BusinessError('MEMBER_NOT_FOUND');
    }
    return member;
  }
}
