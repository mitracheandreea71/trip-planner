import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { CitiesModule } from './cities/cities.module.js';
import { TripsModule } from './trips/trips.module.js';
import { RecommendationsModule } from './recommendations/recommendations.module.js';
import { UsersModule } from './users/users.module.js';
import { HealthController } from './health.controller.js';
import { CountriesModule } from './countries/countries.module.js';
import { AttractionsModule } from './attractions/attractions.module.js';
import { AccommodationModule } from './accommodation/accommodation.module.js';
import { WeatherModule } from './weather/weather.module.js';
import { FlightsModule } from './flights/flights.module.js';
import { TransportModule } from './transport/transport.module.js';
import { AdminModule } from './admin/admin.module.js';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, envFilePath: ['../../.env', '.env'] }), PrismaModule, AuthModule, AdminModule, CitiesModule, CountriesModule, AttractionsModule, AccommodationModule, WeatherModule, FlightsModule, TransportModule, TripsModule, RecommendationsModule, UsersModule],
  controllers: [HealthController],
})
export class AppModule {}
