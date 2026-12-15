import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateTripDto } from './dto/create-trip.dto.js';

@Injectable()
export class TripsService {
  constructor(private readonly prisma: PrismaService) {}
  list(userId: string) {
    return this.prisma.trip.findMany({ where: { userId }, include: { destinations: { include: { city: { include: { country: true } } }, orderBy: { position: 'asc' } } }, orderBy: { createdAt: 'desc' } });
  }
  async get(userId: string, id: string) {
    const trip = await this.prisma.trip.findFirst({
      where: { id, userId },
      include: {
        destinations: {
          include: {
            city: { include: { country: true, accommodationAreas: true } },
            days: {
              include: { stops: { include: { attraction: true }, orderBy: { sortOrder: 'asc' } } },
              orderBy: { dayNumber: 'asc' },
            },
          },
          orderBy: { position: 'asc' },
        },
      },
    });
    if (!trip) throw new NotFoundException('Vacanța nu a fost găsită.');
    const routes: Array<{ from: string; to: string; options: Array<{ id: string; mode: string; durationMinutes: number; estimatedPriceEur: number; provider: string | null; bookingUrl: string | null }> }> = [];
    for (let i=0; i<trip.destinations.length-1; i++) {
      const from = trip.destinations[i].cityId, to = trip.destinations[i+1].cityId;
      routes.push({ from: trip.destinations[i].city.name, to: trip.destinations[i+1].city.name, options: await this.prisma.transportRoute.findMany({ where: { fromCityId: from, toCityId: to }, orderBy: { durationMinutes: 'asc' } }) });
    }
    return { ...trip, transportBetweenCities: routes };
  }
  async create(userId: string, dto: CreateTripDto) {
    if (dto.startDate && dto.endDate && new Date(dto.endDate) <= new Date(dto.startDate)) throw new UnprocessableEntityException('Data întoarcerii trebuie să fie după data plecării.');
    const ids = dto.destinations.map(destination => destination.cityId);
    if (new Set(ids).size !== ids.length) throw new UnprocessableEntityException('Fiecare oraș poate apărea o singură dată în itinerar.');
    const cities = await this.prisma.city.findMany({ where: { id: { in: ids } }, select: { id: true } });
    if (cities.length !== ids.length) throw new UnprocessableEntityException('Unul dintre orașele selectate nu există.');
    const trip = await this.prisma.trip.create({
      data: {
        userId, title: dto.title.trim(), origin: dto.origin.trim(),
        startDate: dto.startDate ? new Date(dto.startDate) : undefined,
        endDate: dto.endDate ? new Date(dto.endDate) : undefined,
        budgetEur: dto.budgetEur, travelers: dto.travelers ?? 1,
        destinations: { create: dto.destinations.map((destination, position) => ({
          cityId: destination.cityId, nights: destination.nights, position,
          days: { create: Array.from({ length: destination.nights }, (_, day) => ({ dayNumber: day + 1 })) },
        })) },
      },
      include: { destinations: { include: { city: { include: { country: true } }, days: true }, orderBy: { position: 'asc' } } },
    });
    return trip;
  }
}
