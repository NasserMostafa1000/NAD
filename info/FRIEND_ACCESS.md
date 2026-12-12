# NAD API — Remote Swagger (Egypt)

**All tokens / credentials:** send [TOKENS.md](./TOKENS.md) alone.

## Open Swagger

**URL:** https://participation-birth-riverside-percent.trycloudflare.com/docs

1. No LocalTunnel password page — open the link directly.
2. **Authorize** → paste `Bearer <token>` from `TOKENS.md`.
3. Servers dropdown → **Same origin** (`/`) — do **not** pick `127.0.0.1`.

Host must keep running:
- `php artisan serve` on port 8000
- `cloudflared tunnel --url http://127.0.0.1:8000`
