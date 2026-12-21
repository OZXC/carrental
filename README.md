# Car Rental

Starter project with a React + TypeScript + Tailwind CSS frontend and an
ASP.NET Core REST API backend, backed by PostgreSQL in Docker.

## Requirements

- Node.js (LTS)
- .NET 10 SDK
- Docker Desktop

## Run locally

Start PostgreSQL in Docker:

```powershell
Copy-Item .env.example .env
docker compose up -d db
```

The database listens only on your computer at `localhost:5432` and persists
data in a Docker volume.

Set the API's local development connection string with .NET user-secrets:

```powershell
dotnet user-secrets set "ConnectionStrings:CarRental" "Host=localhost;Port=5432;Database=carrental;Username=carrental;Password=dev-only-password" --project backend\CarRental.Api
```

If you change `POSTGRES_PASSWORD` in `.env`, use that same password in the
connection string. The `.env` file and user-secrets are local and are not
committed to git.

Start the API in one terminal:

```powershell
dotnet run --project backend\CarRental.Api
```

It listens at `http://localhost:5117`. Check the API and database connection at
`http://localhost:5117/api/health`. In Development, the API applies EF Core
migrations, adds four demo vehicles when the fleet is empty, and refreshes one
clearly marked sample reservation at startup. Production migrations create the
tables without adding demo inventory.

The sample fleet is stored in PostgreSQL. Search with both ISO dates to see
which active vehicles have no overlapping confirmed reservation:

```text
GET http://localhost:5117/api/vehicles?pickupDate=2030-01-15&returnDate=2030-01-18
```

The return date is exclusive. Sample cars, prices, and reservations are demo
data, not real rental inventory or terms.

Start the frontend in another terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`). The Vite dev server
proxies `/api` requests to the ASP.NET Core backend.

Stop PostgreSQL with `docker compose down`. Its data volume remains in place;
`docker compose down -v` removes the volume and deletes the local database data.

For production, apply migrations deliberately before deployment rather than
relying on the Development-only startup migration:

```powershell
dotnet tool install --global dotnet-ef --version 10.0.15
dotnet ef database update --project backend\CarRental.Api
```

## Production checks

```powershell
cd frontend
npm run build
npm run lint
cd ..\backend\CarRental.Api
dotnet build
```
