# NAD — Outstanding Work & Gaps

**Last updated:** 2026-11-23  
**Repository:** `NAD/`

This document lists incomplete work, stubs, and items that require external credentials or a Flutter/native team.  
Backend and web surfaces for local demos are largely in place.

---

## 1. Scope split

| Team | Owns |
|------|------|
| Backend + web | Laravel API, Owner Dashboard, Barista web reference, customer web pages, Path B screen |
| Flutter / native | Store-ready tablet app, iOS App Clip, Live Activities, Play / App Store release |

Flutter integration details: [INFO.md](./INFO.md).

---

## 2. Completed (web / backend)

| Area | Status |
|------|--------|
| Multi-tenant Laravel API (owner, admin, device, customer) | Done |
| Owner Dashboard (overview, history, branches, wallet, subscription, branding, settings, admin) | Done |
| Owner Staff & Tablets management | Done |
| Barista web reference (pair → shift → order lifecycle) | Done |
| Customer order page (`/o/{token}`) | Done |
| Path B customer screen (`/screen/{branch}`) | Done |
| Display live API | Done |
| Branding logo upload | Done |
| Configurable demo credentials (`NAD_DEMO_*`) | Done |
| PHPUnit feature suite | Done |
| Swagger UI + OpenAPI | Done |

---

## 3. Requires external credentials

These cannot be finished in application code alone.

| Item | Required action |
|------|-----------------|
| Apple Wallet (`.pkpass`) | Apple Pass Type ID and signing certificates |
| Google Wallet | Google Wallet issuer credentials |
| Firebase Cloud Messaging | Firebase project and server credentials |
| Apple APNs / App Clip | APNs key and App Clip identifiers (native team) |
| Web Push (VAPID) | Generate and configure `NAD_VAPID_*` |
| Payment gateway | Tap / PayTabs / Stripe account and webhook secrets |
| Production domain + HTTPS | DNS, TLS certificates, production `APP_URL` |

---

## 4. Infrastructure (optional locally; required for production)

| Item | Notes |
|------|-------|
| Redis | Cache, queues, rate limiting |
| Queue workers | `php artisan queue:work` for async push |
| Laravel Reverb (or equivalent) | Realtime updates; web clients currently poll |
| Production hardening | `APP_DEBUG=false`, `NAD_DEMO_EXPOSE=false`, secret rotation |

---

## 5. Stubbed server behaviour

| Area | Current behaviour |
|------|-------------------|
| FCM / APNs / Web Push delivery | Logged / stubbed |
| Apple / Google Wallet pass files | Stub or HTTP 501 |
| Payment webhooks | Accepted stub |
| Reverb channel authentication | Placeholder signature |

---

## 6. Flutter / native ownership

| Item | Notes |
|------|-------|
| Flutter branch board (production) | Replaces or complements `NAD Barista/` |
| iOS App Clip + Live Activity + parent app | Consume `/api/v1/c/*` |
| Google Play / App Store submission | Native binaries only |
| Native offline-first UX | API already supports `Idempotency-Key` |

---

## 7. Optional web enhancements

| Item | Notes |
|------|-------|
| Printable static QR kit | Order and screen QRs exist; print pack UI is optional |
| Dedicated activity-log admin UI | `order_events` exist; no dedicated audit console |
| Table reservations product | Mock UI only; not Phase 1 OpenAPI |
| POS / Foodics / `external_id` | Phase 2 per commercial quotation |

---

## 8. Related documents

| Document | Description |
|----------|-------------|
| [API.md](./API.md) | HTTP API reference |
| [INFO.md](./INFO.md) | Flutter handoff |
| `Backend/docs/openapi.yaml` | Machine-readable contract |
