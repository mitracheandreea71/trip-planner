import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { AccommodationController } from './accommodation.controller.js';

@Module({ imports: [AuthModule], controllers: [AccommodationController] })
export class AccommodationModule {}
