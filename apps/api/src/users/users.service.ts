import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}
  async favorites(userId: string) { return { items: await this.prisma.favorite.findMany({ where: { userId }, include: { city: { include: { country: true } } }, orderBy: { createdAt: 'desc' } }) }; }
  async addFavorite(userId: string, cityId: string) {
    if (!await this.prisma.city.findUnique({ where: { id: cityId }, select: { id: true } })) throw new NotFoundException('Orașul nu a fost găsit.');
    const favorite = await this.prisma.favorite.upsert({ where: { userId_cityId: { userId, cityId } }, create: { userId, cityId }, update: {}, include: { city: { include: { country: true } } } });
    return { favorite };
  }
  async removeFavorite(userId: string, cityId: string) {
    await this.prisma.favorite.deleteMany({ where: { userId, cityId } });
    return { ok: true };
  }
}
