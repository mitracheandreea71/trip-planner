import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { WeatherController } from './weather.controller.js';

@Module({ imports: [AuthModule], controllers: [WeatherController] })
export class WeatherModule {}
