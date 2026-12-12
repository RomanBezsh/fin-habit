# FinHabit backend

The first milestone authenticates Telegram Mini App users, stores their Telegram profile and default settings in PostgreSQL, and displays their first name in React.

## Local backend

Requirements are the .NET 10 SDK and Docker Compose.

1. Copy `.env.example` to `.env` and set a local PostgreSQL password. Start PostgreSQL with `docker compose up -d --wait`.
2. Add these keys to the API project's .NET user secrets. ASP.NET Core also reads the corresponding environment variables.

   | User secrets key | Environment variable | Value |
   | --- | --- | --- |
   | `ConnectionStrings:FinHabit` | `ConnectionStrings__FinHabit` | `Host=127.0.0.1;Port=5432;Database=finhabit;Username=finhabit;Password=<local password>` |
   | `Telegram:BotToken` | `Telegram__BotToken` | Token for the bot that opens the Mini App |
   | `Jwt:SigningKey` | `Jwt__SigningKey` | Independent random secret of at least 32 bytes |
   | `Frontend:Origin` | `Frontend__Origin` | Exact React origin without a trailing slash, when hosted separately |

3. From `backend`, restore the EF tool, apply the initial migration, and run the API.

   ```sh
   dotnet tool restore
   dotnet ef database update --project src/FinHabit.Infrastructure --startup-project src/FinHabit.Api -- --environment Development
   dotnet run --project src/FinHabit.Api
   ```

4. Open `/scalar/v1` on the API's development URL. OpenAPI is available at `/openapi/v1.json`.

## Telegram Mini App

Serve React from a Telegram-accessible HTTPS URL and configure that URL on the Telegram bot. React uses same-origin `/api` requests by default. If the API is hosted at a separate HTTPS origin, set `VITE_API_BASE_URL` before building React and configure `Frontend:Origin` on the API.

Open the app from Telegram. React sends the signed `Telegram.WebApp.initData` to `POST /api/auth/telegram`, then uses the returned bearer token for `GET /api/users/me`. The home page displays the first name returned by the API. A regular browser without Telegram launch data displays the generic greeting.
