CREATE TYPE "BudgetLevel" AS ENUM ('LOW', 'MID', 'HIGH');
CREATE TYPE "TravelStyle" AS ENUM ('CULTURE', 'FOOD', 'NATURE', 'NIGHTLIFE', 'BEACH', 'FAMILY');
CREATE TYPE "TripStatus" AS ENUM ('DRAFT', 'PLANNED', 'COMPLETED');
CREATE TYPE "TransportMode" AS ENUM ('TRAIN', 'BUS', 'FLIGHT', 'FERRY');
CREATE TYPE "AttractionCategory" AS ENUM ('LANDMARK', 'MUSEUM', 'FOOD', 'NATURE', 'ENTERTAINMENT', 'NEIGHBORHOOD');

CREATE TABLE "users" (
  "id" TEXT NOT NULL, "name" VARCHAR(80) NOT NULL, "email" VARCHAR(254) NOT NULL,
  "password_hash" TEXT NOT NULL, "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL, CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "countries" (
  "id" TEXT NOT NULL, "name" TEXT NOT NULL, "name_ro" TEXT NOT NULL, "code" CHAR(2) NOT NULL,
  CONSTRAINT "countries_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "cities" (
  "id" TEXT NOT NULL, "name" TEXT NOT NULL, "slug" TEXT NOT NULL, "region" TEXT,
  "latitude" DOUBLE PRECISION NOT NULL, "longitude" DOUBLE PRECISION NOT NULL,
  "country_id" TEXT NOT NULL, "recommended_days" INTEGER NOT NULL DEFAULT 3,
  "budget_level" "BudgetLevel" NOT NULL DEFAULT 'MID', "travel_styles" "TravelStyle"[] DEFAULT ARRAY[]::"TravelStyle"[],
  "estimated_daily_eur" INTEGER NOT NULL DEFAULT 90, "short_description" VARCHAR(500) NOT NULL,
  CONSTRAINT "cities_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "attractions" (
  "id" TEXT NOT NULL, "city_id" TEXT NOT NULL, "name" TEXT NOT NULL, "description" TEXT,
  "category" "AttractionCategory" NOT NULL, "visit_hours" DOUBLE PRECISION NOT NULL DEFAULT 2,
  "price_eur" DOUBLE PRECISION, "latitude" DOUBLE PRECISION, "longitude" DOUBLE PRECISION,
  CONSTRAINT "attractions_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "accommodation_areas" (
  "id" TEXT NOT NULL, "city_id" TEXT NOT NULL, "name" TEXT NOT NULL, "description" TEXT NOT NULL,
  "average_nightly_eur" DOUBLE PRECISION NOT NULL, "transit_score" INTEGER NOT NULL DEFAULT 80,
  "recommended_for" TEXT[] NOT NULL, CONSTRAINT "accommodation_areas_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "airports" (
  "id" TEXT NOT NULL, "city_id" TEXT NOT NULL, "name" TEXT NOT NULL, "iata_code" CHAR(3) NOT NULL,
  CONSTRAINT "airports_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "airport_transfers" (
  "id" TEXT NOT NULL, "airport_id" TEXT NOT NULL, "accommodation_area_id" TEXT NOT NULL,
  "mode" TEXT NOT NULL, "duration_minutes" INTEGER NOT NULL, "price_eur" DOUBLE PRECISION NOT NULL,
  "details" TEXT, CONSTRAINT "airport_transfers_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "climate_profiles" (
  "id" TEXT NOT NULL, "city_id" TEXT NOT NULL, "month" INTEGER NOT NULL,
  "average_temp_c" DOUBLE PRECISION NOT NULL, "rainfall_mm" DOUBLE PRECISION NOT NULL,
  "sunshine_hours" DOUBLE PRECISION NOT NULL, "estimated_daily_eur" DOUBLE PRECISION NOT NULL,
  "crowd_level" INTEGER NOT NULL DEFAULT 3, CONSTRAINT "climate_profiles_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "transport_routes" (
  "id" TEXT NOT NULL, "from_city_id" TEXT NOT NULL, "to_city_id" TEXT NOT NULL,
  "mode" "TransportMode" NOT NULL, "duration_minutes" INTEGER NOT NULL,
  "estimated_price_eur" DOUBLE PRECISION NOT NULL, "provider" TEXT, "booking_url" TEXT,
  CONSTRAINT "transport_routes_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "trips" (
  "id" TEXT NOT NULL, "user_id" TEXT NOT NULL, "title" TEXT NOT NULL, "origin" TEXT NOT NULL,
  "start_date" DATE, "end_date" DATE, "budget_eur" DOUBLE PRECISION, "travelers" INTEGER NOT NULL DEFAULT 1,
  "status" "TripStatus" NOT NULL DEFAULT 'DRAFT', "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "trips_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "trip_destinations" (
  "id" TEXT NOT NULL, "trip_id" TEXT NOT NULL, "city_id" TEXT NOT NULL, "position" INTEGER NOT NULL,
  "nights" INTEGER NOT NULL DEFAULT 2, CONSTRAINT "trip_destinations_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "trip_days" (
  "id" TEXT NOT NULL, "trip_destination_id" TEXT NOT NULL, "day_number" INTEGER NOT NULL, "notes" TEXT,
  CONSTRAINT "trip_days_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "trip_stops" (
  "id" TEXT NOT NULL, "trip_day_id" TEXT NOT NULL, "attraction_id" TEXT, "title" TEXT NOT NULL,
  "notes" TEXT, "start_time" TEXT, "sort_order" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "trip_stops_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "favorites" (
  "id" TEXT NOT NULL, "user_id" TEXT NOT NULL, "city_id" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "favorites_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "price_observations" (
  "id" TEXT NOT NULL, "city_id" TEXT NOT NULL, "category" TEXT NOT NULL, "month" INTEGER NOT NULL,
  "price_eur" DOUBLE PRECISION NOT NULL, "source" TEXT NOT NULL,
  "observed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "price_observations_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "users_email_key" ON "users"("email");
CREATE UNIQUE INDEX "countries_code_key" ON "countries"("code");
CREATE UNIQUE INDEX "cities_slug_key" ON "cities"("slug");
CREATE INDEX "cities_country_id_idx" ON "cities"("country_id");
CREATE INDEX "attractions_city_id_category_idx" ON "attractions"("city_id", "category");
CREATE UNIQUE INDEX "airports_iata_code_key" ON "airports"("iata_code");
CREATE UNIQUE INDEX "climate_profiles_city_id_month_key" ON "climate_profiles"("city_id", "month");
CREATE UNIQUE INDEX "transport_routes_from_city_id_to_city_id_mode_key" ON "transport_routes"("from_city_id", "to_city_id", "mode");
CREATE INDEX "trips_user_id_created_at_idx" ON "trips"("user_id", "created_at");
CREATE UNIQUE INDEX "trip_destinations_trip_id_position_key" ON "trip_destinations"("trip_id", "position");
CREATE UNIQUE INDEX "trip_days_trip_destination_id_day_number_key" ON "trip_days"("trip_destination_id", "day_number");
CREATE UNIQUE INDEX "favorites_user_id_city_id_key" ON "favorites"("user_id", "city_id");
CREATE INDEX "price_observations_city_id_category_month_idx" ON "price_observations"("city_id", "category", "month");

ALTER TABLE "cities" ADD CONSTRAINT "cities_country_id_fkey" FOREIGN KEY ("country_id") REFERENCES "countries"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "attractions" ADD CONSTRAINT "attractions_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "accommodation_areas" ADD CONSTRAINT "accommodation_areas_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "airports" ADD CONSTRAINT "airports_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "airport_transfers" ADD CONSTRAINT "airport_transfers_airport_id_fkey" FOREIGN KEY ("airport_id") REFERENCES "airports"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "airport_transfers" ADD CONSTRAINT "airport_transfers_accommodation_area_id_fkey" FOREIGN KEY ("accommodation_area_id") REFERENCES "accommodation_areas"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "climate_profiles" ADD CONSTRAINT "climate_profiles_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "transport_routes" ADD CONSTRAINT "transport_routes_from_city_id_fkey" FOREIGN KEY ("from_city_id") REFERENCES "cities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "transport_routes" ADD CONSTRAINT "transport_routes_to_city_id_fkey" FOREIGN KEY ("to_city_id") REFERENCES "cities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "trips" ADD CONSTRAINT "trips_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "trip_destinations" ADD CONSTRAINT "trip_destinations_trip_id_fkey" FOREIGN KEY ("trip_id") REFERENCES "trips"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "trip_destinations" ADD CONSTRAINT "trip_destinations_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "trip_days" ADD CONSTRAINT "trip_days_trip_destination_id_fkey" FOREIGN KEY ("trip_destination_id") REFERENCES "trip_destinations"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "trip_stops" ADD CONSTRAINT "trip_stops_trip_day_id_fkey" FOREIGN KEY ("trip_day_id") REFERENCES "trip_days"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "trip_stops" ADD CONSTRAINT "trip_stops_attraction_id_fkey" FOREIGN KEY ("attraction_id") REFERENCES "attractions"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "favorites" ADD CONSTRAINT "favorites_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "price_observations" ADD CONSTRAINT "price_observations_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
