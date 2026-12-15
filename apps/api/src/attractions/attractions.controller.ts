import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Controller('attractions')
export class AttractionsController {
  constructor(private readonly prisma: PrismaService) {}
  @Get() async list(@Query('cityId') cityId?: string, @Query('category') category?: string) {
    const categories = ['LANDMARK','MUSEUM','FOOD','NATURE','ENTERTAINMENT','NEIGHBORHOOD'];
    if(category&&!categories.includes(category))throw new BadRequestException('Categoria obiectivului nu este validă.');
    return { items: await this.prisma.attraction.findMany({ where: { ...(cityId?{cityId}:{}), ...(category?{category:category as never}:{}) }, include: { city: { select: { name: true, slug: true } } }, orderBy: [{ cityId: 'asc' }, { name: 'asc' }], take: 200 }) };
  }
}
