# Promocodes

Управление промокодами и аналитика. CQRS: запись в MongoDB, чтение из ClickHouse.

## Запуск

**Нужно:** Docker Desktop (Windows/macOS) или Docker + Compose (Linux), ~4 GB RAM.

```bash
docker compose up --build
```

| URL | Сервис |
|-----|--------|
| http://localhost:5173 | Frontend |
| http://localhost:3000/api | API |

Первый запуск — 4 демо-промокода создаются автоматически (если БД пуста).

```bash
docker compose down          # остановка, данные сохраняются
docker compose down -v       # остановка + сброс данных
docker compose up --build -d # фоновый режим
```

## Что на чём

| Контейнер | Технология | Роль |
|-----------|------------|------|
| `frontend` | React, Vite, TanStack Query/Table | UI |
| `api` | NestJS, Mongoose | Backend |
| `mongodb` | MongoDB 7 | Запись: create, update, apply |
| `clickhouse` | ClickHouse 24 | Чтение: таблицы, аналитика |
| `redis` | Redis 7 | Кэш GET-запросов |

Мутации → MongoDB → sync → ClickHouse. Таблица на фронте читает ClickHouse.

## Локальная разработка

Инфраструктура в Docker, код локально:

```bash
docker compose up mongodb clickhouse redis -d

cd backend && cp .env.example .env && npm install && npm run start:dev
cd frontend && npm install && npm run dev
```

Frontend: http://localhost:5173 (прокси `/api` → `:3000`).
