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

## Academy

The development HTTP profile and Vite proxy use port 5028. The database can be a local PostgreSQL instance. Use the same database for EF migrations, the importer and the API.

For a new database, apply the EF migrations above before importing. From the repository root, set FINHABIT_COURSE_DB in the environment to the Npgsql connection string of the migrated database and run the following commands.

```sh
python3 curriculum/verify.py
dotnet run --project curriculum/Import -- curriculum/course.json
dotnet run --project backend/src/FinHabit.Api --launch-profile http
```

The API selects the latest version of finhabit-ua-01. The course document contains answer keys and should stay on the server. See [sample requests](src/FinHabit.Api/server.http). Send the Telegram login bearer token on catalog and quiz requests to read and save account progress. Guests can submit quizzes and get feedback, with progress stored by the client per browser origin.

A perfect quiz records a completion once per user, course and stable lesson ID. Publishing an updated lesson with the same ID keeps the previous completion. Use a new ID for a distinct lesson.

Run this read-only query in pgAdmin to list the lessons in the current version.

```sql
WITH course AS (
    SELECT "Payload" FROM "FinHabitCourses"
    WHERE "Id" = 'finhabit-ua-01' ORDER BY "Version" DESC LIMIT 1
)
SELECT m->>'title' AS module, l->>'id' AS id, l->>'title' AS lesson,
       jsonb_array_length(l->'questions') AS questions, (l->>'xp')::int AS xp
FROM course
CROSS JOIN LATERAL jsonb_array_elements("Payload"->'modules') AS m
CROSS JOIN LATERAL jsonb_array_elements(m->'lessons') AS l
ORDER BY id;
```

## Personal finance

The HTTP development profile and Vite use localhost:5028. Apply EF migrations through PersonalFinance. Operations are stored in FinancialOperations and savings targets in FinancialGoals. All finance API requests need the Telegram login bearer token. Ownership comes from that token.

| Method | Path | Result |
|---|---|---|
| GET | /api/finance?month=2026-12 | Selected month's entries, totals for the previous five months with activity, and all goals |
| POST | /api/finance/operations | Create an income or expense |
| PUT or DELETE | /api/finance/operations/{id} | Replace or delete an owned entry |
| POST | /api/finance/goals | Create a savings target |
| PUT or DELETE | /api/finance/goals/{id} | Replace or delete an owned target |

Operation example

```json
{"type":"expense","amount":125.50,"category":"Продукти","comment":"Обід","date":"2026-12-01"}
```

Goal example

```json
{"title":"Навчання","target":10000,"saved":1500,"contribution":500}
```

Use positive UAH amounts to two decimal places. Saved amounts and planned monthly contributions can be zero. Goals are manual trackers and do not generate transactions. The monthly net is income minus expenses recorded for that month, without a starting balance. Comparison uses recorded months without extrapolating a partial month.

Guest mode uses browser storage for the current origin only. Existing browser entries remain local. The legacy demo prefix is omitted when reading old data. No guest data is uploaded into an account.

Run tests/check_finance.py with Python requests, a disposable API at 127.0.0.1:5789 and TEST_OWNER_TOKEN and TEST_OTHER_TOKEN for two fresh test users. The script writes test entries only in that test environment.
