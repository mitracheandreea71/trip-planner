import { Body, Controller, Delete, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import { IsString } from 'class-validator';
import type { Request } from 'express';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { UsersService } from './users.service.js';

class FavoriteDto { @IsString() cityId!: string; }
@Controller('users/me/favorites')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly users: UsersService) {}
  @Get() list(@Req() req: Request & { user: { sub: string } }) { return this.users.favorites(req.user.sub); }
  @Post() add(@Body() dto: FavoriteDto, @Req() req: Request & { user: { sub: string } }) { return this.users.addFavorite(req.user.sub, dto.cityId); }
  @Delete() remove(@Query('cityId') cityId: string, @Req() req: Request & { user: { sub: string } }) { return this.users.removeFavorite(req.user.sub, cityId); }
}

@Controller('users/me/visited')
@UseGuards(JwtAuthGuard)
export class VisitedCitiesController {
  constructor(private readonly users: UsersService) {}
  @Get() list(@Req() req: Request & { user: { sub: string } }) { return this.users.visitedCities(req.user.sub); }
  @Post() add(@Body() dto: FavoriteDto, @Req() req: Request & { user: { sub: string } }) { return this.users.addVisitedCity(req.user.sub, dto.cityId); }
  @Delete() remove(@Query('cityId') cityId: string, @Req() req: Request & { user: { sub: string } }) { return this.users.removeVisitedCity(req.user.sub, cityId); }
}
