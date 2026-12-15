import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { CitiesController } from './cities.controller.js';
import { CitiesService } from './cities.service.js';

@Module({ imports: [AuthModule], controllers: [CitiesController], providers: [CitiesService], exports: [CitiesService] })
export class CitiesModule {}
