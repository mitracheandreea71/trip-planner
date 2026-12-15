import { Injectable, BadRequestException } from '@nestjs/common';
import { CitiesService } from '../cities/cities.service.js';

@Injectable()
export class RecommendationsService {
  constructor(private readonly cities: CitiesService) {}
  bestTime(city: string, budget?: number) {
    if (!city) throw new BadRequestException('Parametrul city este obligatoriu.');
    return this.cities.bestTime(city, budget);
  }
}
