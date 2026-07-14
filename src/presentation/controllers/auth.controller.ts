import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AuthUseCases } from '../../application/use-cases/auth/auth.use-cases';
import { LoginDto } from '../../application/dtos/auth.dto';
import { CurrentUser } from '../decorators/current-user.decorator';
import { JwtAuthGuard } from '../guards/jwt-auth.guard';
import type { AuthUser } from '../../shared/constants/auth-user';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthUseCases) {}

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto.email, dto.password);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return this.auth.me(user.id);
  }
}
