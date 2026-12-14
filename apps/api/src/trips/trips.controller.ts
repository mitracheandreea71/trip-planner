import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CreateTripDto } from './dto/create-trip.dto';
import { TripsService } from './trips.service';

@Controller('trips')
@UseGuards(JwtAuthGuard)
export class TripsController {
  constructor(private readonly trips: TripsService) {}
  @Get() list(@Req() req: Request & { user: { sub: string } }) { return this.trips.list(req.user.sub); }
  @Get(':id') get(@Param('id') id: string, @Req() req: Request & { user: { sub: string } }) { return this.trips.get(req.user.sub, id); }
  @Post() create(@Body() dto: CreateTripDto, @Req() req: Request & { user: { sub: string } }) { return this.trips.create(req.user.sub, dto); }
}
