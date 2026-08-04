# Security Standard (Sypec)

## Principles

- **Never trust the frontend**: validate every input at the boundary with Zod (server actions, API routes, query params, body, headers).
- **Secure by design** (OWASP Top 10 mindset): least privilege, defense in depth, fail closed.
- **Secrets**: never in code, never in logs, never in client bundles.

## Current auth model (admin)

- Server-side session via httpOnly cookie (HMAC-signed). No admin token in `localStorage`.
- Credentials from env: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`.
- CSRF: origin/referer checks on state-changing server actions.
- Timing protection: uniform response for unknown users (hash dummy comparison).
- Login rate limiting is planned (arrives with `sypec-foundations`).

> In transition: `sypec-foundations` replaces this with DB-backed sessions (argon2id), login rate limit, and role enforcement (ADMIN/EDITOR cap).

## Secrets handling

- `.env` is gitignored; commit only `.env.example` with placeholders.
- **Fail-fast at startup**: validate required env vars (DB URL, admin secret) before serving requests; fail at boot, not mid-request.
- Never log passwords, tokens, cookies, or full `DATABASE_URL` (may contain credentials).
- `ADMIN_SESSION_SECRET` must be a long random value (>= 32 chars).

## Data (in transition)

> In transition: arrives with `sypec-foundations` (Supabase PostgreSQL).

- RLS enabled with **default-deny** on critical tables; backend uses service key only.
- No Supabase client in the frontend; all data access through server code.
- SQL always parameterized (Prisma prepared statements / parameterized queries).
- Never expose internal IDs or schema details to clients beyond what's needed.

## Input validation

- All Zod schemas live in `src/lib/validations/`; apply them at the boundary (server actions, route handlers).
- Reject unknown keys and enforce types, ranges, and formats.
- Prices: integers only (guaraníes), no float money.

## Error handling

- Never leak stack traces, SQL, file paths, or internal errors to clients.
- Return generic, translated user-facing messages; log details server-side only (and sanitized).

## PR security checklist

- [ ] No secrets committed (grep for env values, tokens, keys).
- [ ] New inputs validated with Zod at the boundary.
- [ ] No `localStorage` for tokens; httpOnly cookies for sessions.
- [ ] State-changing actions check auth + CSRF origin.
- [ ] No sensitive data in logs or error responses.
- [ ] No new vulnerable dependencies (`npm audit` clean for critical/high).
