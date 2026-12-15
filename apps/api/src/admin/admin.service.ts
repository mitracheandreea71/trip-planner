import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async listRequests() {
    const requests = await this.prisma.registrationRequest.findMany({
      where: { status: 'PENDING' },
      select: { id: true, name: true, email: true, createdAt: true },
      orderBy: { createdAt: 'asc' },
    });
    return { requests };
  }

  async approveRequest(id: string) {
    return this.prisma.$transaction(async (transaction) => {
      const request = await transaction.registrationRequest.findUnique({ where: { id } });
      if (!request) throw new NotFoundException('Cererea nu a fost găsită.');
      if (request.status !== 'PENDING' || !request.passwordHash) {
        throw new ConflictException('Cererea a fost deja procesată.');
      }
      const claimed = await transaction.registrationRequest.updateMany({
        where: { id, status: 'PENDING' },
        data: { status: 'APPROVED', passwordHash: null, reviewedAt: new Date() },
      });
      if (claimed.count === 0) throw new ConflictException('Cererea a fost deja procesată.');
      const existingUser = await transaction.user.findUnique({
        where: { email: request.email },
        select: { id: true },
      });
      if (existingUser) throw new ConflictException('Există deja un cont cu acest email.');

      const user = await transaction.user.create({
        data: { name: request.name, email: request.email, passwordHash: request.passwordHash },
        select: { id: true, name: true, email: true, createdAt: true, isActive: true },
      });
      return { user };
    });
  }

  async rejectRequest(id: string) {
    const request = await this.prisma.registrationRequest.findUnique({ where: { id }, select: { status: true } });
    if (!request) throw new NotFoundException('Cererea nu a fost găsită.');
    if (request.status !== 'PENDING') throw new ConflictException('Cererea a fost deja procesată.');
    const result = await this.prisma.registrationRequest.updateMany({
      where: { id, status: 'PENDING' },
      data: { status: 'REJECTED', passwordHash: null, reviewedAt: new Date() },
    });
    if (result.count === 0) throw new ConflictException('Cererea a fost deja procesată.');
    return { ok: true };
  }

  async listUsers() {
    const users = await this.prisma.user.findMany({
      where: { role: 'USER' },
      select: { id: true, name: true, email: true, createdAt: true, isActive: true },
      orderBy: { createdAt: 'desc' },
    });
    return { users };
  }

  async deactivateUser(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, role: true, isActive: true },
    });
    if (!user) throw new NotFoundException('Utilizatorul nu a fost găsit.');
    if (user.role !== 'USER') throw new ForbiddenException('Conturile de administrator nu pot fi dezactivate aici.');
    if (!user.isActive) return { ok: true };

    const result = await this.prisma.user.updateMany({
      where: { id, role: 'USER', isActive: true },
      data: { isActive: false },
    });
    if (result.count === 0) throw new ConflictException('Starea utilizatorului s-a schimbat. Reîncarcă lista.');
    return { ok: true };
  }
}
