import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const cookies = Object.fromEntries((request.headers.cookie || '').split(';').map((part: string) => part.trim().split('=').map(decodeURIComponent)));
    const token = cookies.trip_planner_session || request.headers.authorization?.replace(/^Bearer\s+/i, '');
    if (!token) throw new UnauthorizedException('Autentifică-te pentru a continua.');
    try { request.user = await this.jwt.verifyAsync(token); return true; }
    catch { throw new UnauthorizedException('Sesiunea a expirat. Intră din nou în cont.'); }
  }
}
