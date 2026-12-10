# 🌾 SmartFarm Assistant

> Weather-based crop advisory for farmers in Madhya Pradesh. A Spring Boot REST API with a React web client.

![Java](https://img.shields.io/badge/Java-21-orange?logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.5-6DB33F?logo=springboot&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?logo=postgresql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?logo=docker&logoColor=white)

**Live demo:** [smartfarm-web-one.vercel.app](https://smartfarm-web-one.vercel.app)

> Hosted on free tiers (Render + Vercel). The first request after a period of inactivity can be slow while the API wakes up.

This repository contains the **Spring Boot backend** (repo root) and the **React frontend** (`/frontend`).

---

## What it does

- **Farmers** register, pick their district, add the crops they are growing, and open a daily **"Today"** view with rule-based advice computed from a weather forecast: heat, cold, rain, irrigation, disease risk and harvest timing.
- **Alerts:** a scheduled job runs every 3 hours, evaluates weather for target locations and creates notifications for high-severity conditions. Notifications are pushed over WebSocket (STOMP).
- **Admins** manage crops, fertilizers, market prices and pest alerts, and answer farmer queries.
- The first version targets **Madhya Pradesh** (seeded MP crops and district reference data).

## Tech stack

| Layer | Technologies |
| :--- | :--- |
| Language / build | Java 21, Maven (wrapper included) |
| Framework | Spring Boot 3.5.3 (Web, Validation, Cache, Scheduling, WebSocket) |
| Security | Spring Security, stateless JWT (jjwt 0.11.5), BCrypt, method-level `@PreAuthorize` |
| Persistence | Spring Data JPA, Hibernate, PostgreSQL |
| External API | WeatherAPI.com (current weather + forecast), cached with Caffeine |
| API docs | springdoc-openapi (Swagger UI) |
| Testing | JUnit 5, Mockito |
| Packaging / hosting | Docker (multi-stage build), Render (API), Supabase (PostgreSQL), Vercel (frontend) |
| Frontend | React 19, Vite, Tailwind CSS, React Router, Recharts, i18next (EN / HI / MR / PA) |

## Architecture

```mermaid
flowchart LR
  A["React app (Vercel)"] -->|"REST + JWT"| B["Spring Boot API (Render)<br/>auth, scheduler, cache"]
  A -.->|"WebSocket /ws-notifications"| B
  B --> C[("PostgreSQL (Supabase)")]
  B -->|"forecast, cached"| D["WeatherAPI.com"]
```

The backend follows a layered structure: `controller` → `service` → `repository` → `entity`, with request/response `dto` classes, a global `@RestControllerAdvice` for consistent error responses, and separate `config`, `security` and `scheduler` packages.

## Security

- Stateless authentication with signed JWTs; passwords hashed with BCrypt.
- Two roles, `FARMER` and `ADMIN`. Public registration always creates a `FARMER`; the admin account is seeded from environment variables, never from code.
- Method-level authorization with `@PreAuthorize`; custom JSON responses for 401 and 403.
- Password change requires the current password and is rate-limited to **5 failed attempts per 15 minutes per user** (in-memory limiter).
- All secrets (database, JWT, weather API key) come from environment variables. A unit test checks that upstream API errors do not leak the API key.

## API overview

Full, interactive documentation is in Swagger UI (`/swagger-ui.html`).

| Area | Base path | Access |
| :--- | :--- | :--- |
| Auth | `/api/auth` (`/register`, `/login`) | Public |
| Current user | `/api/users/me`, `/api/users/me/profile`, `/api/users/me/password` | Authenticated |
| User management | `/api/users` | Admin |
| Crops | `/api/crops` (`/search`, `/by-name`, `/recommend`) | Read: public/authenticated · Write: Admin |
| My crops | `/api/user-crops` | Farmer |
| Today view | `/api/today` | Farmer |
| Weather | `/api/weather` (`/live`, `/forecast`) | Authenticated |
| Recommendations | `/api/recommendations` (`/by-city`, `/by-location`) | Authenticated |
| Notifications | `/api/notifications` | Authenticated |
| Pest alerts | `/api/alerts` | Read: authenticated · Create: Admin |
| Fertilizers / market prices | `/api/fertilizers`, `/api/market-prices` | Read: authenticated · Write: Admin |
| Farming tips | `/api/tips` | Farmer |
| Expert queries | `/api/queries` | Farmer (ask) · Admin (answer / manage) |
| Reference data | `/api/meta/districts` | Public |

## Run locally

**Prerequisites:** Java 21, PostgreSQL, a [WeatherAPI.com](https://www.weatherapi.com/) key.

1. Create a database, e.g. `smartfarm`.
2. Create a `.env` file in the project root (it is git-ignored):

```env
DB_URL=jdbc:postgresql://localhost:5432/smartfarm
DB_USERNAME=postgres
DB_PASSWORD=your-db-password
JWT_SECRET=a-long-random-string-of-at-least-32-characters
JWT_EXPIRATION=86400000            # milliseconds (24 h)
WEATHER_API_KEY=your-weatherapi-key
WEATHER_API_URL=https://api.weatherapi.com/v1/current.json
ADMIN_EMAIL=admin@example.com      # optional: seeds an admin user on first start
ADMIN_PASSWORD=choose-a-strong-one # optional
CORS_ALLOWED_ORIGINS=http://localhost:5173
```

3. Start the API:

```bash
./mvnw spring-boot:run
```

The API runs on `http://localhost:8080`; Swagger UI is at `/swagger-ui.html`.

**With Docker:**

```bash
docker build -t smartfarm-api .
docker run --env-file .env -p 8080:8080 smartfarm-api
```

**Frontend:** see [`frontend/README.md`](frontend/README.md).

## Tests

```bash
./mvnw -Dtest='WeatherServiceTest,UserServicePasswordTest' test
```

Current coverage is focused on two areas: the weather service (forecast parsing, caching, error handling) and the password-change logic (validation, rate limiting, encoding). Controller and security integration tests are not written yet.

## Known limitations

- The schema is managed by Hibernate (`ddl-auto=update`). Flyway was removed to simplify the first Render deployment; versioned migrations are a future improvement.
- Market prices are admin-entered. There is no live mandi-price feed yet.
- Notifications are broadcast on a shared WebSocket topic rather than routed per user.
- The password-attempt limiter is in-memory, so it works for a single instance only.
- Test coverage is limited (see above).
- Supports Madhya Pradesh only for now.

## Author

**Sandeep Meena** · [LinkedIn](https://www.linkedin.com/in/sandeep-meena57) · [GitHub](https://github.com/Sandeep-meena57)
