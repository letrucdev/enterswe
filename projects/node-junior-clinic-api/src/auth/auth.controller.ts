import { Public } from '@nestjs/authentication';
import { Body, Controller, HttpCode, Post } from '@nestjs/common';
import { RegisterRequest } from '../account/account.schemas.ts';
import { type AccountResponse, AccountService } from '../account/account.service.ts';
import { LoginRequest, RefreshRequest } from './auth.schemas.ts';
import { AuthService, type TokenResponse } from './auth.service.ts';

@Public()
@Controller('api/v1/auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly accounts: AccountService,
  ) {}

  @Post('register')
  register(@Body({ schema: RegisterRequest }) request: RegisterRequest): Promise<AccountResponse> {
    return this.accounts.registerPatient(request);
  }

  @Post('login')
  @HttpCode(200)
  login(@Body({ schema: LoginRequest }) request: LoginRequest): Promise<TokenResponse> {
    return this.auth.login(request);
  }

  @Post('refresh')
  @HttpCode(200)
  refresh(@Body({ schema: RefreshRequest }) request: RefreshRequest): Promise<TokenResponse> {
    return this.auth.refresh(request.refreshToken);
  }

  @Post('logout')
  @HttpCode(204)
  logout(@Body({ schema: RefreshRequest }) request: RefreshRequest): Promise<void> {
    return this.auth.logout(request.refreshToken);
  }
}
