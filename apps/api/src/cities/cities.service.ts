import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

const monthNames = ['Ianuarie','Februarie','Martie','Aprilie','Mai','Iunie','Iulie','August','Septembrie','Octombrie','Noiembrie','Decembrie'];

@Injectable()
export class CitiesService {
  constructor(private readonly prisma: PrismaService) {}
  async list(query?: string) {
    const q = query?.trim();
    const items = await this.prisma.city.findMany({ where: q ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { country: { nameRo: { contains: q, mode: 'insensitive' } } }] } : undefined, include: { country: true }, orderBy: { name: 'asc' }, take: 100 });
    return { items };
  }
  detail(slug: string) { return this.prisma.city.findUnique({ where: { slug }, include: { country: true, attractions: true, accommodationAreas: true, airports: { include: { transfers: true } }, climateProfiles: { orderBy: { month: 'asc' } } } }); }
  async bestTime(slug: string, budget?: number) {
    const city = await this.prisma.city.findUnique({ where: { slug }, include: { climateProfiles: true } });
    if (!city) throw new NotFoundException('Orașul nu a fost găsit.');
    const scored = city.climateProfiles.map(profile => {
      const temperatureScore = Math.max(0, 100 - Math.abs(profile.averageTempC - 22) * 5);
      const sunshineScore = Math.min(100, profile.sunshineHours * 10);
      const rainScore = Math.max(0, 100 - profile.rainfallMm * 0.75);
      const crowdScore = Math.max(0, 100 - (profile.crowdLevel - 1) * 20);
      const target = budget ?? city.estimatedDailyEur;
      const costScore = Math.max(0, 100 - Math.max(0, profile.estimatedDailyEur - target) * 0.8);
      const score = Math.round(temperatureScore * 0.3 + sunshineScore * 0.22 + rainScore * 0.16 + crowdScore * 0.14 + costScore * 0.18);
      return { month: profile.month, monthName: monthNames[profile.month - 1], score, averageTempC: profile.averageTempC, rainfallMm: profile.rainfallMm, sunshineHours: profile.sunshineHours, estimatedDailyEur: profile.estimatedDailyEur, crowdLevel: profile.crowdLevel };
    }).sort((a,b) => b.score - a.score);
    return { city: { id: city.id, name: city.name }, basedOn: 'medii climatice și estimări sezoniere', months: scored.slice(0, 3) };
  }
}
