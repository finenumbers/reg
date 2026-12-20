# Reg Platform

Internal telecom ops platform. Phone numbers, groups, registrations, and live calls are read from the RTU API.

**Repository:** [github.com/finenumbers/reg](https://github.com/finenumbers/reg) · **Release:** [v1.328.0](https://github.com/finenumbers/reg/releases/tag/v1.328.0)

## Stack (approved)

- Next.js App Router + TypeScript
- PostgreSQL + Prisma
- Better Auth (username login) + RBAC
- shadcn/ui + Tailwind CSS (custom tables + column filters)
- ssh2 + p-queue
- Docker Compose `db` → `migrate` → `app` (external NPM reverse proxy)

## GHCR images (linux/amd64)

| Image                                     | Use                                                                   |
| ----------------------------------------- | --------------------------------------------------------------------- |
| `ghcr.io/finenumbers/reg:latest`          | App (Portainer redeploy)                                              |
| `ghcr.io/finenumbers/reg:latest-migrator` | `prisma migrate deploy`, then CDR category/status and tariff backfill |

Versioned tags (`:1.0.0`, …) are also published by CI; production compose uses **`latest` only**.

## Docs

- [**Portainer + NPM deploy**](docs/deploy-portainer.md) — production stack (`docker-compose.portainer.yml`)
- [architecture](docs/architecture.md)
- [security model](docs/security-model.md)
- [data model](docs/data-model.md)
- [implementation plan](docs/implementation-plan.md)
- [open questions](docs/open-questions.md)
- [current phase](docs/current-phase.md)
- [next steps](docs/next-steps.md)
- [production checklist](docs/production-checklist.md)
- [backup and restore](docs/backup-and-restore.md)
- [smoke tests](docs/smoke-tests.md)

## Local development

```bash
cp .env.example .env
# edit secrets — set ADMIN_USERNAME / ADMIN_PASSWORD for first admin

docker compose up -d db
npm install
npx prisma migrate dev   # or: npm run db:push (dev only)
npm run db:seed          # RBAC seed + admin bootstrap (also runs on app start)
npm run dev
```

Sign in at `/login` with the bootstrap username/password.

Health:

- `GET /api/healthz` — liveness
- `GET /api/readyz` — env + database readiness

Tests / smoke:

```bash
npm test
npm run smoke                    # requires app listening on BASE_URL
BASE_URL=http://localhost:3000 npm run smoke
```

## Admin bootstrap

Idempotent bootstrap creates the first admin from env when the users table is empty, and ensures the `admin` role if the username already exists:

- `npm run db:seed`
- `npm run bootstrap:admin`
- automatic on Node app startup (`instrumentation.ts`), after platform baseline (RBAC + allowlist)

Public sign-up is disabled. Do not log or commit `ADMIN_PASSWORD`.

## Auth schema

Better Auth Prisma models are **adapter/CLI-generated**:

```bash
npm run auth:generate
```

Do not hand-author conflicting auth table definitions. App RBAC (`roles` / `permissions` / `user_roles`) sits on top of Better Auth user ids.

## Security notes

- Job codes are local. The app does not send a command to the softswitch
- No arbitrary shell endpoints
- PuTTYgen `.ppk` import is implemented via `ppk-to-openssh` + `sshpk` normalize; passphrase is import-time only and never stored
- Private keys encrypted at rest with AES-256-GCM (`APP_ENCRYPTION_KEY`, 64 hex chars)
- Settings UI/API mask keys (`hasPrivateKey` / fingerprint) — replace only, never export
- SSH connection test is auth/session only and sends no command
- RTU SOAP access check (Settings) is one read of `getObjects`. The password is AES-256-GCM ciphertext. A pasted PEM certificate is trusted only by that check. The client cannot build a write. API keys cannot call it.
- `regs.poll` reads the RTU registration pages when Settings regular registration polling is on.
- Auto-poll is Settings-only (`regsPollEnabled`; fixed 30 s interval); in-process loop starts at boot; single `app` replica required
- Admin/settings/audit routes require RBAC permissions; anonymous users are redirected or rejected
- Mutating APIs require same-origin Origin/Referer; login, import retry, and SSH-test are rate-limited (in-memory; single replica)
- Machine API keys (Settings → API-ключи): read-only `regs:read` + `phones:read`; `Authorization: Bearer` / `X-Api-Key`; 10 000 req/min per key; no poll/sync/settings/SSH/RTU-import/tariffs/SMG-xlsx-export

## Settings / SSH APIs

- `GET /api/settings` — settings for the admin screen, including saved logins and passwords (`settings:write`, session only)
- `PUT /api/settings` — SSH host/port/username + poll/artifact settings
- `PUT /api/settings/ssh/key` — replace private key (`.ppk` / PEM/OpenSSH)
- `POST /api/settings/ssh/test` — connection test (`ssh:test`)
- `PUT /api/settings/rtu/key` — replace the RTU SOAP password (`settings:write`; session only)
- `POST /api/settings/rtu/test` — one read of `getObjects` (`settings:write`; session only)
- `GET|POST /api/settings/api-keys` — list / create machine keys (`settings:write`; secret shown once on create)
- `DELETE /api/settings/api-keys/[id]` — revoke key

### Machine read API (API key)

```http
Authorization: Bearer reg_<secret>
```

Allowed with `regs:read` / `phones:read`: `GET /api/regs*`, `GET /api/phones*` (except RTU POST), `GET /api/groups`, `GET /api/groups/status`, `GET /api/jobs`. Mask and tariff routes (`/api/masks`, `/api/tariffs`, including facets, import, and export) and SMG xlsx export (`/api/smg/export`) are session-only and are not open to API keys.

APIs:

- `GET /api/regs` — list current states (`regs:read`); filters: `filters` JSON, `phoneQ`, paging
- `GET /api/regs/[phone]` — current state + change history (`regs:read`)
- `GET /api/regs/facets` — column facet values (`regs:read`)
- `GET /api/regs/export` — XLSX export (`regs:read`)
- `GET /api/regs/status` — last scheduled poll + counts for ops widgets (`regs:read`)

UI (`/regs`):

- List with phone search, column filters, pagination
- Row click opens a detail sheet (history)
- Registrations refresh from Settings «Включить регулярный опрос регистраций» (`regsPollEnabled`), every 30 seconds. There is no manual poll button.

## Phones

APIs:

- `GET /api/phones` — list endpoints/gateways by `kind` (`phones:read`); filters: `filters` JSON, `phoneQ`, paging
- `GET /api/phones/facets` — column facet values (`phones:read`)
- `GET /api/phones/export` — XLSX export from template (`phones:read`)
- `GET /api/phones/ufw-export` — UFW rules XLSX from DB snapshot (`phones:read`; nothing persisted)
- `GET /api/phones/status` — last sync status (`phones:read`)

UI (`/phones`):

- Kind select (gateways / registered / unregistered / error), phone search, column filters
- SIP unregistered highlighting on registered trunks; XLSX export
- **Импорт в РТУ** — выбор XLSX → скачивание CSV; name→ID групп из БД (`routing_groups`, раздел «Входящие группы»)
- **Импорт в UFW** — XLSX с тремя листами правил (шлюзы / транки с рег. / без рег.) из IP-полей снимка БД

## Incoming groups

APIs:

- `GET /api/groups` — routing groups catalog (`phones:read`)
- `GET /api/groups/status` — last groups load stamp and summary (`phones:read`)

UI (`/groups`):

- Read-only ID / Name table (sorted by ID ascending)
- The snapshot is replaced by the RTU page «Входящие группы» when Settings regular phone-and-group load is on. There is no manual load button.

## Masks

Session only (`phones:read`). API keys are rejected. The catalog is not used to rate calls.

- `GET /api/masks` — current snapshot, paging. `filters` selects from the whole snapshot, then the page is sliced
- `GET /api/masks/facets` — one column's values over that same filtered snapshot
- `POST /api/masks/import` — replace the snapshot from an XLSX. The header row must be `Разрядность`, `Категория`, `ABC`, `Маска`, `Тип`, `Покупка`, `Премиум`, in that order
- `GET /api/masks/export` — the whole snapshot as XLSX. Filters are not applied

UI (`/masks`): table, column filters, **Импорт XLSX**, and **Экспорт XLSX**. «Маска» is right-aligned. A failed file leaves the previous snapshot in place. The nav block sits above Settings and also contains Tariffs.

## Tariffs

Session only (`phones:read`). API keys are rejected.

- `GET /api/tariffs` — current snapshot, paging. `filters` selects from the whole snapshot, then the page is sliced
- `GET /api/tariffs/facets` — one column's values over that same filtered snapshot
- `POST /api/tariffs/import` — replace the snapshot from an XLSX (`Направления`, `Регион`, `ABC`, `Разрядность`, `Нумерация`, `Цена`)
- `GET /api/tariffs/export` — the whole snapshot as XLSX. Filters are not applied. Export does not rate calls.

UI (`/tariffs`): table, column filters, **Импорт XLSX**, and **Экспорт XLSX**. A failed file leaves the previous snapshot in place.

## Jobs / Audit (Phase 6)

- `GET /api/jobs` — job run history (`regs:read`); `/jobs` UI with status filter + expandable failure detail
- `GET /api/audit` — audit events (`audit:read`); `/audit` UI with action/actor filters + sanitized meta expand
- `GET /api/dashboard` — home snapshot (session only; machine API keys are rejected)
- `GET /api/dashboard/calls` — today's chart and the rolling last two hours (`series` selects the call set; session only; hidden without `phones:read`, and CDR is not read)
- Home `/` is the platform home (no nav item; the logo links here). It shows which feeds need attention, a row of status cards without routing groups, and today's call charts. The area under the heading scrolls. Registrations stay at `/regs`

## Production (Phase 7)

**Preferred:** Portainer + GHCR + external NPM — see [docs/deploy-portainer.md](docs/deploy-portainer.md) and [`docker-compose.portainer.yml`](docker-compose.portainer.yml).

```bash
# Local build (dev/ops host)
cp .env.example .env
# set BETTER_AUTH_SECRET, BETTER_AUTH_URL, APP_ENCRYPTION_KEY (not examples)
docker compose up -d --build
BASE_URL=http://localhost:3000 npm run smoke
```

- Production compose attaches `app` to external NPM network `proxy` (no public `:3000`)
- NPM: forward `/` and `/api` to the same `app:3000` upstream; set `BETTER_AUTH_URL` to the public HTTPS origin
- Auto-poll: turn on Settings «Включить регулярный опрос регистраций» (`regsPollEnabled`) after the RTU API account is saved and the read is intended. The read does not use SSH. Keep a single `app` replica
- Backups: `npm run backup:db` — also vault `APP_ENCRYPTION_KEY` ([backup-and-restore.md](docs/backup-and-restore.md))
- Full go-live list: [production-checklist.md](docs/production-checklist.md)

### Must not (production)

- Scale `app` horizontally without leader election
- Enable auto-poll with multiple replicas
- Deploy with placeholder secrets / example encryption key
- Lose `APP_ENCRYPTION_KEY` while expecting to reuse encrypted SSH keys
