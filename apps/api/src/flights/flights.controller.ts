import { BadRequestException, Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { FlightsService } from './flights.service.js';

@Controller('flights')
@UseGuards(JwtAuthGuard)
export class FlightsController {
  constructor(private readonly flights: FlightsService) {}
  @Get('search') search(
    @Query('cityId') cityId: string,
    @Query('start') start: string,
    @Query('end') end: string,
    @Query('stayDays') stayDays: string,
  ) {
    const nights = Number(stayDays);
    if (!cityId || !start || !end || !Number.isInteger(nights)) {
      throw new BadRequestException('Sunt necesare orașul, perioada concediului și numărul de zile.');
    }
    return this.flights.search({ cityId, start, end, stayDays: nights });
  }
}
