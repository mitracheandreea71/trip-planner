import { Controller, Get, Query, ServiceUnavailableException, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { FlightsService } from './flights.service.js';

@Controller('flights')
@UseGuards(JwtAuthGuard)
export class FlightsController {
  constructor(private readonly flights: FlightsService) {}
  @Get('search') search(@Query('from') from: string, @Query('to') to: string, @Query('date') date?: string) {
    if (!from || !to) throw new ServiceUnavailableException('Integrarea de zboruri va necesita aeroporturile de plecare și destinație.');
    return this.flights.search({ from, to, date });
  }
}
