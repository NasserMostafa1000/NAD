# NAD — Flutter Developer Guide

Integration guide for building the **barista tablet (Flutter)** and optional **customer App Clip / Android** clients against the existing Laravel API.

Companion documents: [API.md](./API.md) · [MISSING.md](./MISSING.md)

---

## 1. Repository map

| Path | Role |
|------|------|
| `Backend/` | Laravel 11 API — HTTP source of truth |
| `NAD Dashboard/` | React owner / admin web app |
| `NAD Barista/` | React tablet UI (behaviour reference, not the Flutter app) |
| `Backend/docs/openapi.yaml` | OpenAPI 3.1 contract |
| `info/API.md` | Human-readable endpoint reference |
| `info/MISSING.md` | Stubs and external dependencies |

### Local endpoints

| Service | URL |
|---------|-----|
| API base | `http://127.0.0.1:8000/api/v1` |
| Swagger UI | `http://127.0.0.1:8000/docs` |
| Customer order page | `http://127.0.0.1:8000/o/{token}` |
| Path B display screen | `http://127.0.0.1:8000/screen/{branchPublicId}` |

### Payload conventions

- JSON keys: `snake_case`
- Order / branch / device public ids: ULID (26 characters)
- Staff ids in device APIs: numeric string (e.g. `"12"`)
- Times: ISO-8601 UTC

---

## 2. Tablet authentication

1. Owner issues a **6-character pairing code** (Dashboard → Tablets, or demo code).
2. Tablet calls `POST /device/pair` (unauthenticated).
3. Persist `token` in secure storage.
4. Send on every device request:

```http
Authorization: Bearer {device_token}
Accept: application/json
Content-Type: application/json
```

5. For mutating calls, send `Idempotency-Key: {uuid}` (safe replay for 24 hours).

Invalid or unpaired device → `401` / `403` with a stable `code` field.

---

## 3. Local demo credentials

`GET /api/v1/demo` (when `NAD_DEMO_EXPOSE=true`):

| Item | Default |
|------|---------|
| Pairing code | `4F7K29` |
| Staff PIN | `1234` |
| Owner (web only) | `sara@cafenad.test` / `password` |

After pairing, **start a shift** before creating or updating orders.

---

## 4. Device (barista) flow

### 4.1 Pair

```http
POST /api/v1/device/pair
```

```json
{
  "code": "4F7K29",
  "name": "Counter tablet",
  "platform": "android",
  "model": "Galaxy Tab A9+",
  "app_version": "1.0.0",
  "fcm_token": "optional"
}
```

`platform`: `android` | `ipados`  
Success `201`: `{ token, device, bootstrap }`

### 4.2 Bootstrap

```http
GET /api/v1/device/bootstrap
```

Returns device, venue, branch (`next_number`, `business_date`), branding, settings, staff, `current_shift`, and Reverb config (may be empty locally).

### 4.3 Heartbeat (~every 30 seconds)

```http
POST /api/v1/device/heartbeat
```

```json
{ "app_version": "1.0.0", "battery": 80 }
```

If `settings_version` changes, refetch bootstrap.

### 4.4 FCM token

```http
PUT /api/v1/device/fcm-token
```

```json
{ "fcm_token": "..." }
```

Returns `204`. Server-side push delivery may still be stubbed until Firebase is configured.

### 4.5 Staff and shift

```http
GET  /api/v1/device/staff
POST /api/v1/device/shifts
DELETE /api/v1/device/shifts/current
```

Start shift body:

```json
{ "staff_id": "1", "pin": "1234" }
```

| Condition | HTTP | `code` |
|-----------|------|--------|
| Wrong PIN | 422 | `pin_invalid` |
| Locked out | 423 | `staff_locked` |
| No open shift on write | 403 | `shift_required` |

### 4.6 List orders

```http
GET /api/v1/device/orders?scope=active
GET /api/v1/device/orders?scope=today&status=completed&q=125
```

Response shape: `{ data: Order[], counts: { waiting, called, completed_today, cancelled_today } }`

### 4.7 Create order

```http
POST /api/v1/device/orders
Idempotency-Key: <uuid>
```

```json
{ "number": "125" }
```

or

```json
{ "next": true }
```

| Status | Meaning |
|--------|---------|
| 201 | Created (includes `qr.url`, `qr.expires_at`) |
| 200 | Number already active today; existing order returned |
| 409 | Number used and closed today (`order_number_used`) — offer reopen |

Display `qr.url` full-screen for the customer to scan.

### 4.8 Order lifecycle

| Action | Endpoint |
|--------|----------|
| Detail + events | `GET /device/orders/{order}` |
| Reissue QR | `POST /device/orders/{order}/qr` |
| Call / call again | `POST /device/orders/{order}/call` |
| Complete | `POST /device/orders/{order}/complete` |
| Cancel | `POST /device/orders/{order}/cancel` |
| Reopen | `POST /device/orders/{order}/reopen` (shift manager) |
| Link wallet card | `POST /device/orders/{order}/link-card` |
| Test alert | `POST /device/test-alert` |

Path `{order}` is the order **public ULID**, not the receipt number.

Cancel body example:

```json
{ "reason": "customer_left" }
```

Allowed reasons: `wrong_number` | `customer_left` | `duplicate` | `other`

Optional on actions: `{ "occurred_at": "<ISO-8601>" }` for offline replay.

### 4.9 Order fields (device)

- `id`, `number`, `status` (`waiting` | `called` | `completed` | `cancelled`)
- `call_count`, `linked`, `linked_platforms`
- Timestamps: `created_at`, `first_called_at`, `last_called_at`, …
- On create / QR: `qr.url`, `qr.expires_at`

---

## 5. Customer API (App Clip / Android / web)

Authentication is the **22-character token** in the path (from the QR URL). After first link, store and send:

```http
X-Customer-Key: {key}
```

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/c/config` | Public VAPID / Reverb config |
| GET | `/c/orders/{token}` | Customer order + branding |
| POST | `/c/orders/{token}/link` | Link phone |
| POST | `/c/orders/{token}/push-targets` | Register push targets |
| POST | `/c/orders/{token}/wallet` | Wallet URLs (may be stubbed) |
| POST | `/c/broadcasting/auth` | Private channel auth |

Link body:

```json
{ "platform": "ios", "locale": "en" }
```

`platform`: `ios` | `android` | `web`  
Expired token → `410` `token_expired`

A hosted web customer page already exists at `/o/{token}` for demos; native App Clip remains a Flutter/iOS deliverable.

---

## 6. Error contract

```json
{
  "message": "Human-readable explanation",
  "code": "shift_required",
  "errors": {},
  "meta": {}
}
```

Common codes:

`unauthenticated`, `device_unpaired`, `subscription_inactive`, `shift_required`, `role_required`, `pin_invalid`, `staff_locked`, `pairing_code_invalid`, `not_found`, `invalid_transition`, `order_number_used`, `order_link_limit`, `token_expired`, `customer_key_required`, `wallet_disabled`, `validation_failed`, `rate_limited`

---

## 7. Suggested Flutter architecture

1. Secure storage for the device Sanctum token  
2. HTTP client (Dio or generated from OpenAPI) with Bearer + `Idempotency-Key` + `code` handling  
3. Screens aligned with the React Barista reference:  
   - Pairing  
   - Staff PIN / shift  
   - Keypad + Next  
   - Active board (Call / Complete / Cancel)  
   - Full-screen QR  
4. Heartbeat timer and FCM refresh → `PUT /device/fcm-token`  
5. Realtime (later) via Reverb when configured  
6. Offline queue using stable idempotency keys  

Reference implementation: `NAD Barista/src/lib/api.ts`, `NAD Barista/src/pages/OrdersPage.tsx`

---

## 8. Owner APIs (not for the tablet)

Owner web uses `/auth/login` and `/owner/*`.  
Admin uses `/admin/*`.  
The tablet must **not** use owner login.

Issue pairing codes from the owner app:

```http
POST /api/v1/owner/pairing-codes
Authorization: Bearer {owner_token}
```

```json
{ "branch_id": "<optional branch public_id>" }
```

---

## 9. Local checklist

1. MySQL running; `Backend/.env` database credentials set  
2. `cd Backend && php artisan serve --host=127.0.0.1 --port=8000`  
3. `php artisan nad:demo` — confirm pairing code and PIN  
4. Flutter `BASE_URL`:  
   - Android emulator: `http://10.0.2.2:8000/api/v1`  
   - Physical device: `http://<LAN-IP>:8000/api/v1`  
5. Verify in Swagger: Pair → Shift → Create order  
6. CORS applies to browsers only; native Flutter is unaffected  

---

## 10. Treat as incomplete until credentials exist

See [MISSING.md](./MISSING.md):

- Real push delivery (FCM / APNs)  
- Signed Apple / Google Wallet passes  
- Production WebSockets  
- In-tablet payment (out of tablet scope)

Available today end-to-end on the API:

**pair → shift → create → call → complete → cancel → customer link**

---

## 11. Contracts

| Artifact | Path |
|----------|------|
| OpenAPI | `Backend/docs/openapi.yaml` |
| API tables | [API.md](./API.md) |
| Gaps | [MISSING.md](./MISSING.md) |

SRS requirement ids (`FR-BAR-*`, `FR-CUS-*`) appear in OpenAPI operation summaries.
