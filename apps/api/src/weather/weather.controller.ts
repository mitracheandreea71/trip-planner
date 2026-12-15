import { Controller, Get, NotFoundException, Param, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('weather')
@UseGuards(JwtAuthGuard)
export class WeatherController {
  constructor(private readonly prisma: PrismaService) {}
  @Get('cities/:slug/months') async monthly(@Param('slug') slug: string) {
    const city = await this.prisma.city.findUnique({ where: { slug }, select: { id: true, name: true, climateProfiles: { orderBy: { month: 'asc' } } } });
    if (!city) throw new NotFoundException('Orașul nu a fost găsit.');
    return { city: city.name, source: 'climate-profile-estimates', liveForecast: false, months: city.climateProfiles };
  }
}
