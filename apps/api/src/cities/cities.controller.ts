import { BadRequestException, Controller, Get, NotFoundException, Param, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { CitiesService } from './cities.service.js';

@Controller('cities')
@UseGuards(JwtAuthGuard)
export class CitiesController {
  constructor(private readonly cities: CitiesService) {}
  @Get() list(@Query('q') query?: string) { return this.cities.list(query); }
  @Get('seasonal') seasonal(@Query('months') monthsQuery?: string) {
    const months = monthsQuery?.split(',').map(Number) ?? [];
    if (!months.length || months.some((month) => !Number.isInteger(month) || month < 1 || month > 12)) {
      throw new BadRequestException('Selectează o perioadă validă pentru filtrarea sezonieră.');
    }
    return this.cities.recommendedForMonths([...new Set(months)]);
  }
  @Get(':slug/best-time') bestTime(@Param('slug') slug: string, @Query('budget') budget?: string) { const amount = budget === undefined ? undefined : Number(budget); if (amount !== undefined && (!Number.isFinite(amount) || amount < 0 || amount > 100000)) throw new BadRequestException('Bugetul trebuie să fie între 0 și 100000 EUR.'); return this.cities.bestTime(slug, amount); }
  @Get(':slug') async detail(@Param('slug') slug: string) { const city = await this.cities.detail(slug); if (!city) throw new NotFoundException('Orașul nu a fost găsit.'); return city; }
}
