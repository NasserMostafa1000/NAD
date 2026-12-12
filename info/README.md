# NAD Documentation Pack

English-only handoff documents for the NAD (Nadi) platform.

| Document | Audience | Purpose |
|----------|----------|---------|
| [API.md](./API.md) | Backend, web, Flutter | HTTP API reference |
| [INFO.md](./INFO.md) | Flutter developers | Tablet & customer client integration guide |
| [MISSING.md](./MISSING.md) | Product & engineering | Gaps, stubs, and external dependencies |

## Related sources of truth

| Resource | Location |
|----------|----------|
| OpenAPI 3.1 contract | `Backend/docs/openapi.yaml` |
| Interactive Swagger UI | `http://127.0.0.1:8000/docs` (local) |
| Laravel backend | `Backend/` |
| Owner web app | `NAD Dashboard/` |
| Barista web reference | `NAD Barista/` |

## Local API base URL

```text
http://127.0.0.1:8000/api/v1
```

## Conventions

- JSON fields use `snake_case`
- Public identifiers are ULIDs (26 characters), except staff API ids (numeric string)
- Error responses always include `message` and machine-readable `code`
- Timestamps are ISO-8601 UTC unless noted

---

*Last updated: 2026-11-23*
