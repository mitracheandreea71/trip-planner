-- Backfill any pre-existing NULL values before enforcing the required Prisma list field.
UPDATE "cities"
SET "travel_styles" = ARRAY[]::"TravelStyle"[]
WHERE "travel_styles" IS NULL;

ALTER TABLE "cities"
  ALTER COLUMN "travel_styles" SET DEFAULT ARRAY[]::"TravelStyle"[],
  ALTER COLUMN "travel_styles" SET NOT NULL;
