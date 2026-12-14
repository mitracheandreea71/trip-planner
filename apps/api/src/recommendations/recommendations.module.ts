import { Module } from '@nestjs/common';
import { CitiesModule } from '../cities/cities.module';
import { RecommendationsController } from './recommendations.controller';
import { RecommendationsService } from './recommendations.service';

@Module({ imports: [CitiesModule], controllers: [RecommendationsController], providers: [RecommendationsService] })
export class RecommendationsModule {}
