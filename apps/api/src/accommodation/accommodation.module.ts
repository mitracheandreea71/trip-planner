import { Module } from '@nestjs/common';
import { AccommodationController } from './accommodation.controller';

@Module({ controllers: [AccommodationController] })
export class AccommodationModule {}
