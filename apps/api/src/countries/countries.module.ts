import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { CountriesController } from './countries.controller.js';

@Module({ imports: [AuthModule], controllers: [CountriesController] })
export class CountriesModule {}
