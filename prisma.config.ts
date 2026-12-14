import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'tsx prisma/seed.ts' },
  // Client generation does not connect to PostgreSQL. Database commands
  // still require DATABASE_URL in the environment.
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
