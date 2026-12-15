import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService, private readonly prisma: PrismaService) {}
  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest();
    const cookies = Object.fromEntries((request.headers.cookie || '').split(';').map((part: string) => part.trim().split('=').map(decodeURIComponent)));
    const token = cookies.trip_planner_session || request.headers.authorization?.replace(/^Bearer\s+/i, '');
    if (!token) throw new UnauthorizedException('Autentifică-te pentru a continua.');
    let payload: { sub?: string };
    try { payload = await this.jwt.verifyAsync<{ sub?: string }>(token); }
    catch { throw new UnauthorizedException('Sesiunea a expirat. Intră din nou în cont.'); }
    if (!payload.sub) throw new UnauthorizedException('Sesiunea nu este validă.');
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true, isActive: true },
    });
    if (!user || !user.isActive) throw new UnauthorizedException('Contul nu este activ.');
    request.user = { sub: user.id, email: user.email, role: user.role };
    return true;
  }
}
