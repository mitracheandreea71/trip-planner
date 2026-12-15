import { BadRequestException, Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { RecommendationsService } from './recommendations.service.js';

@Controller('recommendations')
@UseGuards(JwtAuthGuard)
export class RecommendationsController {
  constructor(private readonly recommendations: RecommendationsService) {}
  @Get('best-time') bestTime(@Query('city') city: string, @Query('budget') budget?: string) { const amount = budget === undefined ? undefined : Number(budget); if (amount !== undefined && (!Number.isFinite(amount) || amount < 0 || amount > 100000)) throw new BadRequestException('Bugetul trebuie să fie între 0 și 100000 EUR.'); return this.recommendations.bestTime(city, amount); }
}
