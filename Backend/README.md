# NAD Backend

Laravel 11 API with a clean **3-tier** layout (like .NET layers):

```
app/
  Presentation/   # Controllers, Middleware, Requests, Resources
  Business/       # Services (business logic)
  Data/           # Models / persistence
```

## Requirements

- PHP 8.2+
- Composer
- MySQL 8.0+ (service `MySQL80` on this machine)
- Redis optional for local (file/database drivers used by default)

## Setup

1. Copy env and set MySQL password:

```bash
cd Backend
# edit .env:
# DB_CONNECTION=mysql
# DB_HOST=127.0.0.1
# DB_PORT=3306
# DB_DATABASE=nad
# DB_USERNAME=root
# DB_PASSWORD=YOUR_PASSWORD
```

2. Create DB + install schema + seed:

```bash
# in MySQL:
# CREATE DATABASE nad CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

php artisan nad:install
php artisan serve --port=8000
```

## Demo accounts (configurable)

Defaults (change in `.env` with `NAD_DEMO_*`):

| Role | Email | Password |
|---|---|---|
| Owner (Dashboard) | `sara@cafenad.test` | `password` |
| Platform Admin | `admin@nad.test` | `password` |
| Tablet pairing | code `4F7K29` | staff PIN `1234` |

```bash
# 1) Edit Backend/.env  →  NAD_DEMO_OWNER_PASSWORD=Secret123  etc.
# 2) Apply to DB + pairing code
php artisan nad:demo --reseed

# Show current values
php artisan nad:demo

# Frontends also read: GET /api/v1/demo
```

Barista app: `cd "../NAD Barista" && npm run dev -- --port 5174`

## API documentation

- **Swagger UI:** http://127.0.0.1:8000/docs  
- **Markdown reference:** [docs/API.md](docs/API.md)  
- **OpenAPI YAML:** [docs/openapi.yaml](docs/openapi.yaml)

Auth: `Authorization: Bearer {token}` (Sanctum)

## PHPUnit tests

```bash
composer test
# or: php artisan test
```

Uses MySQL database `nad_testing` (created automatically). Set `DB_PASSWORD` in `phpunit.xml` if needed.

## React Dashboard

```bash
cd "../NAD Dashboard"
npm install
npm run dev -- --host 127.0.0.1 --port 5173
```

Open `http://127.0.0.1:5173` and sign in with a demo account above.
API base URL defaults to `http://127.0.0.1:8000/api/v1` (`VITE_API_URL`).
