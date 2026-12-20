# Trip Planner

Monorepo pentru planificarea călătoriilor în Europa. Frontend-ul Next.js folosește exclusiv API-ul NestJS; NestJS accesează PostgreSQL prin Prisma. Browserul nu primește URI-ul bazei de date sau chei private de furnizori.

## Structură

```text
apps/
  web/                 Next.js + TypeScript (interfață, Mapbox, formulare)
  api/                 NestJS + TypeScript (API REST modular)
prisma/
  schema.prisma        modele și relații PostgreSQL
  migrations/          migrații versionate
  seed.ts              date de pornire pentru explorer și planner
docker-compose.yml     PostgreSQL local
render.yaml            servicii web și API pe Render
render-deploy.md       configurarea Render + Clever Cloud
```

## Funcționalitate din starter

- Pagini de pornire, Europe Explorer, autentificare și planner multi-city.
- Conturi cu parole hash-uite și sesiuni JWT în cookie HttpOnly.
- Orașe, țări, obiective, zone de cazare, aeroporturi și transferuri în Prisma.
- Favorite și itinerarii cu mai multe destinații, nopți și zile asociate.
- Recomandare de perioadă printr-un scor pentru temperatură, soare, ploaie, aglomerație și buget.
- API-uri separate pentru zboruri, vreme, transferuri și transport. Prețurile de zbor pot fi încărcate din cache-ul Aviasales prin Travelpayouts și includ link spre Aviasales; valorile sunt orientative și pot fi diferite la cumpărare.
- Hartă Mapbox în Europe Explorer, activată printr-un public token limitat la originul frontendului.
- Detalii pentru destinații și atracții, cu fotografii Wikimedia Commons atribuite creatorilor și recomandări sezoniere.
- Destinațiile din România rămân disponibile în planner, dar nu afișează pinuri pe hartă.

Datele de pornire pentru climă, tarife și transferuri sunt estimări demonstrative; nu sunt oferte actuale. Recomandarea sezonului este funcțională ca algoritm, însă calitatea ei depinde de înlocuirea acestor estimări cu date climatice și de preț provenite din surse documentate.

## Dezvoltare locală

Instalează Node.js 22.22.3+ și Docker Desktop. Instrucțiunile complete și variabilele pentru deploy sunt în [render-deploy.md](render-deploy.md).

```powershell
Copy-Item .env.example .env
docker compose up -d db
npm install
npm run db:generate
npm run db:migrate -- --name init
npm run db:seed
```

În terminale separate:

```powershell
npm run dev:api
npm run dev:web
```

Web: http://localhost:3000 · API: http://localhost:4000/api · Health: http://localhost:4000/api/health

## Endpointuri API inițiale

- `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/countries`, `GET /api/cities`, `GET /api/cities/:slug`
- `GET /api/cities/:slug/best-time`, `GET /api/recommendations/best-time?city=:slug`
- `GET /api/attractions?cityId=:id`, `GET /api/accommodation/cities/:slug`
- `GET /api/weather/cities/:slug/months`, `GET /api/transport/routes?fromCityId=:id&toCityId=:id`
- `GET /api/flights/search?cityId=:id&start=YYYY-MM-DD&end=YYYY-MM-DD&stayDays=:count` (necesită `AVIASALES_TOKEN` pe server)
- `GET/POST /api/trips`, `GET /api/trips/:id`, `GET/POST/DELETE /api/users/me/favorites`

## Infrastructură

- **Local:** PostgreSQL în Docker Compose.
- **Baza persistentă:** PostgreSQL Clever Cloud în regiune europeană.
- **Deploy:** configurația Render din `render.yaml` sau proiecte Vercel separate pentru web și API.
- **Migrații:** API-ul Render aplică migrațiile la pornire; proiectul Vercel pentru API rulează `prisma migrate deploy` doar pentru buildurile Production, înainte de compilare, și reîncearcă automat dacă un alt deploy ține temporar advisory lock-ul Prisma. Configurează Root Directory `apps/api` și setează `DATABASE_URL` pentru Production.

Producția curentă folosește proiecte Vercel separate pentru frontend și API. Configurația Render și Clever Cloud rămâne o alternativă și necesită propriile conturi și variabile de mediu.

Pentru prețurile Aviasales, creează un cont Travelpayouts, alătură-te programului Aviasales și setează `AVIASALES_TOKEN` în variabilele de mediu ale API-ului. Nu adăuga tokenul în frontend sau în repository. API-ul de date returnează tarife din cache, nu disponibilitate garantată în timp real.
