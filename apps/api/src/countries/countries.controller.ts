import { Controller, Get, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('countries')
@UseGuards(JwtAuthGuard)
export class CountriesController {
  constructor(private readonly prisma: PrismaService) {}
  @Get() async list() { return { items: await this.prisma.country.findMany({ include: { _count: { select: { cities: true } } }, orderBy: { nameRo: 'asc' } }) }; }
}
