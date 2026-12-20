import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}
  async favorites(userId: string) { return { items: await this.prisma.favorite.findMany({ where: { userId }, include: { city: { include: { country: true } } }, orderBy: { createdAt: 'desc' } }) }; }
  async visitedCities(userId: string) {
    return { items: await this.prisma.visitedCity.findMany({ where: { userId }, select: { cityId: true }, orderBy: { visitedAt: 'desc' } }) };
  }
  async addVisitedCity(userId: string, cityId: string) {
    if (!await this.prisma.city.findUnique({ where: { id: cityId }, select: { id: true } })) throw new NotFoundException('Orașul nu a fost găsit.');
    const visited = await this.prisma.visitedCity.upsert({
      where: { userId_cityId: { userId, cityId } },
      create: { userId, cityId },
      update: {},
    });
    return { visited };
  }
  async removeVisitedCity(userId: string, cityId: string) {
    await this.prisma.visitedCity.deleteMany({ where: { userId, cityId } });
    return { ok: true };
  }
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
