import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { CitiesModule } from './cities/cities.module';
import { TripsModule } from './trips/trips.module';
import { RecommendationsModule } from './recommendations/recommendations.module';
import { UsersModule } from './users/users.module';
import { HealthController } from './health.controller';
import { CountriesModule } from './countries/countries.module';
import { AttractionsModule } from './attractions/attractions.module';
import { AccommodationModule } from './accommodation/accommodation.module';
import { WeatherModule } from './weather/weather.module';
import { FlightsModule } from './flights/flights.module';
import { TransportModule } from './transport/transport.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, envFilePath: ['../../.env', '.env'] }), PrismaModule, AuthModule, CitiesModule, CountriesModule, AttractionsModule, AccommodationModule, WeatherModule, FlightsModule, TransportModule, TripsModule, RecommendationsModule, UsersModule],
  controllers: [HealthController],
})
export class AppModule {}
