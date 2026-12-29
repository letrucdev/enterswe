import { CurrentUser, Public, TokenService } from '@nestjs/authentication';
import { Body, Controller, Get, HttpCode, Post, UnauthorizedException } from '@nestjs/common';
import { z } from 'zod';
import { Accounts, type Staff } from './accounts.ts';

const Login = z.object({ name: z.string(), password: z.string() });
const Refresh = z.object({ refreshToken: z.string() });

@Controller()
export class AuthController {
  constructor(
    private readonly accounts: Accounts,
    private readonly tokens: TokenService,
  ) {}

  // #region login
  @Public()
  @Post('login')
  @HttpCode(200)
  async login(@Body({ schema: Login }) { name, password }: z.infer<typeof Login>) {
    if (!(await this.accounts.verify(name, password))) {
      throw new UnauthorizedException('Wrong name or password');
    }
    return this.tokens.issue(name);
  }
  // #endregion login

  // #region refresh
  @Public()
  @Post('refresh')
  @HttpCode(200)
  refresh(@Body({ schema: Refresh }) { refreshToken }: z.infer<typeof Refresh>) {
    return this.tokens.refresh(refreshToken);
  }
  // #endregion refresh

  // #region me
  @Get('me')
  me(@CurrentUser() staff: Staff): Staff {
    return staff;
  }
  // #endregion me
}
