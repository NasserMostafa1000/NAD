# NAD HTTP API Reference

**Base URL (local):** `http://127.0.0.1:8000/api/v1`  
**Swagger UI:** `http://127.0.0.1:8000/docs`  
**OpenAPI file:** `Backend/docs/openapi.yaml`

This document is the English human-readable companion to the OpenAPI contract.

---

## 1. Conventions

| Topic | Rule |
|-------|------|
| JSON keys | `snake_case` |
| Public ids | ULID (26 chars) for orders, branches, devices, venues |
| Staff ids (device APIs) | Numeric string |
| Auth (owner / admin) | `Authorization: Bearer {user_sanctum_token}` |
| Auth (tablet) | `Authorization: Bearer {device_sanctum_token}` |
| Auth (customer) | Path token; optional `X-Customer-Key` |
| Idempotency | Header `Idempotency-Key: {uuid}` on device writes |
| Timestamps | ISO-8601 UTC |

### Error body

```json
{
  "message": "Human-readable explanation",
  "code": "machine_code",
  "errors": {},
  "meta": {}
}
```

---

## 2. Demo

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/demo` | None | Returns demo emails, passwords, staff PIN, and pairing code when `NAD_DEMO_EXPOSE=true` |

Update values in `Backend/.env` (`NAD_DEMO_*`), then:

```bash
php artisan nad:demo --reseed
```

Show current values without reseeding:

```bash
php artisan nad:demo
```

---

## 3. Authentication (users)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/login` | None | Body: `{ email, password, remember? }` → `{ token, user, venue? }` |
| GET | `/auth/me` | User | Current user profile |
| POST | `/auth/logout` | User | Revoke current token |

---

## 4. Owner (venue dashboard)

Requires a user Sanctum token with venue access.

### 4.1 Analytics and history

| Method | Path | Description |
|--------|------|-------------|
| GET | `/owner/overview` | Today stats, hourly chart, outcomes |
| GET | `/owner/orders` | Order history (`from`, `to`, `status`, `phone`, `order_query`) |

### 4.2 Branches

| Method | Path | Description |
|--------|------|-------------|
| GET | `/owner/branches` | Branches and plan summary |
| POST | `/owner/branches` | Create branch `{ name, location?, city?, code? }` |

### 4.3 Staff

| Method | Path | Description |
|--------|------|-------------|
| GET | `/owner/staff` | List staff |
| POST | `/owner/staff` | Create `{ name, role, pin, all_branches? }` |
| PUT | `/owner/staff/{id}` | Update staff / PIN / active flag |
| DELETE | `/owner/staff/{id}` | Deactivate / soft-delete |

`role`: `barista` | `shift_manager`  
`pin`: exactly 4 digits

### 4.4 Tablets and pairing

| Method | Path | Description |
|--------|------|-------------|
| GET | `/owner/devices` | List paired tablets |
| POST | `/owner/devices/{id}/unpair` | Unpair device and revoke tokens |
| POST | `/owner/pairing-codes` | Issue code `{ branch_id? }` → `{ code, expires_at }` |

### 4.5 Settings, branding, wallet, subscription

| Method | Path | Description |
|--------|------|-------------|
| GET / PUT | `/owner/settings` | Order and alert settings |
| GET / PUT | `/owner/branding` | Cafe name, colour, powered-by |
| POST | `/owner/branding/logo` | Multipart logo upload (`logo` file) |
| GET / PUT | `/owner/wallet` | Wallet welcome copy and stats |
| GET | `/owner/subscription` | Plans, invoices, payment hint |

---

## 5. Admin (platform)

Requires `is_platform_admin`.

| Method | Path | Description |
|--------|------|-------------|
| GET | `/admin/overview` | Platform counters |
| GET | `/admin/venues` | Venue list |

---

## 6. Device (barista tablet)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/device/pair` | None | Pair tablet → `{ token, device, bootstrap }` |
| GET | `/device/bootstrap` | Device | Cold-start payload |
| POST | `/device/heartbeat` | Device | Keep-alive (~30s) |
| PUT | `/device/fcm-token` | Device | Update FCM token |
| GET | `/device/staff` | Device | Staff available for PIN login |
| POST | `/device/shifts` | Device | Start shift `{ staff_id, pin }` |
| DELETE | `/device/shifts/current` | Device | End shift |
| GET | `/device/orders` | Device | `scope=active\|today`; optional `status`, `q` |
| POST | `/device/orders` | Device + shift | `{ number }` or `{ next: true }` |
| GET | `/device/orders/{order}` | Device | Order detail + events |
| POST | `/device/orders/{order}/qr` | Device | Reissue QR |
| POST | `/device/orders/{order}/call` | Device + shift | Call / call again |
| POST | `/device/orders/{order}/complete` | Device + shift | Complete |
| POST | `/device/orders/{order}/cancel` | Device + shift | Cancel `{ reason? }` |
| POST | `/device/orders/{order}/reopen` | Device + shift | Reopen (shift manager) |
| POST | `/device/orders/{order}/link-card` | Device | Link wallet `{ serial }` |
| POST | `/device/test-alert` | Device + shift | Test QR order |

`{order}` = order public ULID.

---

## 7. Customer (phone)

| Method | Path | Description |
|--------|------|-------------|
| GET | `/c/config` | VAPID / Reverb public config |
| GET | `/c/orders/{token}` | Customer order view (22-char QR token) |
| POST | `/c/orders/{token}/link` | Link phone `{ platform, locale? }` |
| POST | `/c/orders/{token}/push-targets` | Register push targets |
| POST | `/c/orders/{token}/wallet` | Wallet URLs (may require credentials) |
| POST | `/c/broadcasting/auth` | Private channel auth |

Optional header after first link: `X-Customer-Key`.

---

## 8. Display (Path B customer screen)

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/display/{branch}/live` | None (throttled) | Idle or current active order + QR for branch ULID |

### Hosted web pages (not under `/api/v1`)

| URL | Description |
|-----|-------------|
| `GET /o/{token}` | Customer order web page (poll, link, alert sound) |
| `GET /screen/{branchPublicId}` | Full-screen Path B display |

---

## 9. Typical sequences

### Owner web

1. `POST /auth/login`  
2. `GET /owner/overview`  
3. `POST /owner/pairing-codes`  
4. Manage staff via `/owner/staff`

### Barista tablet

1. `POST /device/pair`  
2. `POST /device/shifts`  
3. `POST /device/orders` (`next` or number)  
4. `POST .../call` → `POST .../complete`

### Customer

1. Scan QR → open `/o/{token}` or native client  
2. `GET /c/orders/{token}`  
3. `POST /c/orders/{token}/link`

---

## 10. Automated tests

```bash
cd Backend
composer test
# equivalent: php artisan test
```

Uses MySQL database `nad_testing` (created automatically by the test bootstrap).

Covered flows include: demo endpoint, owner login, device pair → shift → create/call/complete, customer/display web pages.

---

## 11. See also

| Document | Purpose |
|----------|---------|
| [INFO.md](./INFO.md) | Flutter integration guide |
| [MISSING.md](./MISSING.md) | Gaps and external dependencies |
| [README.md](./README.md) | Documentation pack index |
