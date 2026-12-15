import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('countries')
export class CountriesController {
  constructor(private readonly prisma: PrismaService) {}
  @Get() async list() { return { items: await this.prisma.country.findMany({ include: { _count: { select: { cities: true } } }, orderBy: { nameRo: 'asc' } }) }; }
}
