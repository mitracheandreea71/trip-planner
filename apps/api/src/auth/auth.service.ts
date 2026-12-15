import { ConflictException, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash, compare } from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto, SignupDto } from './dto/auth.dto.js';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}
  async signup(dto: SignupDto) {
    const email = dto.email.trim().toLowerCase();
    const [user, request] = await Promise.all([
      this.prisma.user.findUnique({ where: { email }, select: { id: true } }),
      this.prisma.registrationRequest.findUnique({ where: { email }, select: { id: true } }),
    ]);
    if (user) throw new ConflictException('Există deja un cont cu acest email.');
    if (request) throw new ConflictException('Există deja o cerere de înregistrare pentru acest email.');
    try {
      await this.prisma.registrationRequest.create({
        data: { name: dto.name.trim(), email, passwordHash: await hash(dto.password, 12) },
      });
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'P2002') {
        throw new ConflictException('Există deja o cerere de înregistrare pentru acest email.');
      }
      throw error;
    }
    return { message: 'Cererea ta a fost trimisă și așteaptă aprobarea administratorului.' };
  }
  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user) {
      const request = await this.prisma.registrationRequest.findUnique({ where: { email } });
      if (request?.status === 'PENDING' && request.passwordHash && await compare(dto.password, request.passwordHash)) {
        throw new ForbiddenException('Cererea ta de înregistrare încă așteaptă aprobarea administratorului.');
      }
      throw new UnauthorizedException('Emailul sau parola nu sunt corecte.');
    }
    if (!user.isActive) throw new ForbiddenException('Contul a fost dezactivat de administrator.');
    if (!(await compare(dto.password, user.passwordHash))) throw new UnauthorizedException('Emailul sau parola nu sunt corecte.');
    return {
      user: this.publicUser(user),
      token: await this.jwt.signAsync({ sub: user.id, email: user.email, role: user.role }),
    };
  }
  async getUser(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, role: true, isActive: true },
    });
    if (!user) throw new UnauthorizedException();
    return { user };
  }
  private publicUser(user: { id: string; name: string; email: string; role: 'USER' | 'ADMIN'; isActive: boolean }) {
    return { id: user.id, name: user.name, email: user.email, role: user.role, isActive: user.isActive };
  }
}
