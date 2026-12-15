import { BadRequestException, Controller, Get, NotFoundException, Param, Query } from '@nestjs/common';
import { CitiesService } from './cities.service.js';

@Controller('cities')
export class CitiesController {
  constructor(private readonly cities: CitiesService) {}
  @Get() list(@Query('q') query?: string) { return this.cities.list(query); }
  @Get(':slug/best-time') bestTime(@Param('slug') slug: string, @Query('budget') budget?: string) { const amount = budget === undefined ? undefined : Number(budget); if (amount !== undefined && (!Number.isFinite(amount) || amount < 0 || amount > 100000)) throw new BadRequestException('Bugetul trebuie să fie între 0 și 100000 EUR.'); return this.cities.bestTime(slug, amount); }
  @Get(':slug') async detail(@Param('slug') slug: string) { const city = await this.cities.detail(slug); if (!city) throw new NotFoundException('Orașul nu a fost găsit.'); return city; }
}
