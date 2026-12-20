CREATE TABLE "visited_cities" (
  "id" TEXT NOT NULL,
  "user_id" TEXT NOT NULL,
  "city_id" TEXT NOT NULL,
  "visited_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "visited_cities_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "visited_cities_user_id_city_id_key" ON "visited_cities"("user_id", "city_id");

ALTER TABLE "visited_cities" ADD CONSTRAINT "visited_cities_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "visited_cities" ADD CONSTRAINT "visited_cities_city_id_fkey" FOREIGN KEY ("city_id") REFERENCES "cities"("id") ON DELETE CASCADE ON UPDATE CASCADE;
