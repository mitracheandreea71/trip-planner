import { Body, Controller, Get, Post, Req, Res, UseGuards } from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service.js';
import { LoginDto, SignupDto } from './dto/auth.dto.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  private cookieOptions() { const prod = process.env.NODE_ENV === 'production'; return { httpOnly: true, secure: prod, sameSite: (prod ? 'none' : 'lax') as 'none' | 'lax', path: '/', maxAge: 14 * 24 * 60 * 60 * 1000 }; }
  @Post('signup') async signup(@Body() dto: SignupDto, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.signup(dto); response.cookie('trip_planner_session', result.token, this.cookieOptions()); return { user: result.user };
  }
  @Post('login') async login(@Body() dto: LoginDto, @Res({ passthrough: true }) response: Response) {
    const result = await this.auth.login(dto); response.cookie('trip_planner_session', result.token, this.cookieOptions()); return { user: result.user };
  }
  @Post('logout') logout(@Res({ passthrough: true }) response: Response) { response.clearCookie('trip_planner_session', this.cookieOptions()); return { ok: true }; }
  @UseGuards(JwtAuthGuard) @Get('me') me(@Req() request: Request & { user: { sub: string } }) { return this.auth.getUser(request.user.sub); }
}
