# Render + Clever Cloud deployment

This repository deploys as two Render Node web services from the monorepo root. PostgreSQL lives on Clever Cloud; neither Render service owns the database.

## 1. Create the database

Create a PostgreSQL add-on in Clever Cloud in a European region. Copy its PostgreSQL connection URI and keep it private. In Render, set the API service's `DATABASE_URL` to that URI. If the add-on URI does not require TLS by default, use its documented SSL connection form (commonly `?sslmode=require`).

## 2. Create the API service

Use the `trip-planner-api` service from `render.yaml`, or create a Node web service manually:

- Root directory: repository root
- Build: `npm install && npm run db:generate && npm run build:api`
- Start: `npm run db:deploy && npm run start:prod --workspace @trip-planner/api`
- Health check: `/api/health`
- Environment: `NODE_ENV=production`, `DATABASE_URL`, a strong `JWT_SECRET`, and `FRONTEND_URL` set to the exact public web origin.

`db:deploy` applies checked-in Prisma migrations at service start, including the shared European destination catalog used by map pins. Seed sample climate and attraction data separately with `npm run db:seed` after the first migration.

## 3. Create the web service

- Root directory: repository root
- Build: `npm install && npm run build:web`
- Start: `npm run start --workspace @trip-planner/web`
- Environment: `NEXT_PUBLIC_API_URL=https://<api-service>.onrender.com/api` and `NEXT_PUBLIC_MAPBOX_TOKEN`.

After both services exist, set API `FRONTEND_URL` to the final web service URL and redeploy the API. Set the web API URL to the API's final URL and redeploy the web service. Keep the Mapbox public token scoped to the website origin.

## Local development

Install Node.js 22.22.3 or newer and Docker Desktop. Copy `.env.example` to `.env`, replace `JWT_SECRET` with a random local secret, then run:

```powershell
docker compose up -d db
npm install
npm run db:generate
npm run db:migrate -- --name init
npm run db:seed
```

Run the API and web app in separate terminals:

```powershell
npm run dev:api
```

```powershell
npm run dev:web
```

Web: `http://localhost:3000` · API: `http://localhost:4000/api` · health: `http://localhost:4000/api/health`.

The seed content is sample data to make the app usable locally. Replace the illustrative climate, accommodation, airport-transfer, and transit estimates with sourced data before presenting them as current travel information.
