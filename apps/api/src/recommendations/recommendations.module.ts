import { Module } from '@nestjs/common';
import { CitiesModule } from '../cities/cities.module.js';
import { RecommendationsController } from './recommendations.controller.js';
import { RecommendationsService } from './recommendations.service.js';

@Module({ imports: [CitiesModule], controllers: [RecommendationsController], providers: [RecommendationsService] })
export class RecommendationsModule {}
