import { BadRequestException, Controller, Get, Query, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('transport')
@UseGuards(JwtAuthGuard)
export class TransportController {
  constructor(private readonly prisma: PrismaService) {}
  @Get('routes') async routes(@Query('fromCityId') fromCityId: string, @Query('toCityId') toCityId: string) {
    if (!fromCityId || !toCityId) throw new BadRequestException('fromCityId și toCityId sunt obligatorii.');
    return { items: await this.prisma.transportRoute.findMany({ where: { fromCityId, toCityId }, orderBy: { durationMinutes: 'asc' } }) };
  }
}
