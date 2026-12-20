ALTER TABLE "cities"
  ADD COLUMN "photo_url" TEXT,
  ADD COLUMN "photo_source_url" TEXT,
  ADD COLUMN "attractions_enriched_at" TIMESTAMP(3);

ALTER TABLE "attractions"
  ADD COLUMN "source_url" TEXT,
  ADD COLUMN "photo_url" TEXT,
  ADD COLUMN "photo_source_url" TEXT;
