import { Controller, Get, NotFoundException, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('accommodation')
@UseGuards(JwtAuthGuard)
export class AccommodationController {
  constructor(private readonly prisma: PrismaService) {}
  @Get('cities/:slug') async cityAreas(@Param('slug') slug: string) {
    const city = await this.prisma.city.findUnique({ where: { slug }, select: { id: true, name: true, accommodationAreas: true, airports: { include: { transfers: { include: { accommodationArea: { select: { name: true } } } } } } } });
    if (!city) throw new NotFoundException('Orașul nu a fost găsit.');
    return { city: city.name, areas: city.accommodationAreas, airports: city.airports };
  }
}
