import { Module } from '@nestjs/common';
import { AccommodationController } from './accommodation.controller.js';

@Module({ controllers: [AccommodationController] })
export class AccommodationModule {}
