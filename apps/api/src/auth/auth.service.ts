import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { hash, compare } from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto, SignupDto } from './dto/auth.dto.js';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService, private readonly jwt: JwtService) {}
  async signup(dto: SignupDto) {
    const email = dto.email.trim().toLowerCase();
    if (await this.prisma.user.findUnique({ where: { email } })) throw new ConflictException('Există deja un cont cu acest email.');
    const user = await this.prisma.user.create({ data: { name: dto.name.trim(), email, passwordHash: await hash(dto.password, 12) } });
    return { user: this.publicUser(user), token: await this.jwt.signAsync({ sub: user.id, email: user.email }) };
  }
  async login(dto: LoginDto) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !(await compare(dto.password, user.passwordHash))) throw new UnauthorizedException('Emailul sau parola nu sunt corecte.');
    return { user: this.publicUser(user), token: await this.jwt.signAsync({ sub: user.id, email: user.email }) };
  }
  async getUser(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id }, select: { id: true, name: true, email: true } });
    if (!user) throw new UnauthorizedException();
    return { user };
  }
  private publicUser(user: { id: string; name: string; email: string }) { return { id: user.id, name: user.name, email: user.email }; }
}
