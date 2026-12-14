# AGENTS.md

TanStack Start app (React 19, plain JavaScript) on Supabase, deployed to Vercel with Nitro.
Read `README.md` first.

## Key files

- `src/routes/`: file-based routes. `_site/` public pages, `_authed/` signed-in pages
  (`portal/` customers, `ops/` staff), plus `login`, `register`, `forgot-password`, `reset-password`.
- `src/lib/server-fns.js`, `ops-fns.js`, `portal-fns.js`, `document-fns.js`: server functions.
  Handlers use `context.getDb()` (from `src/lib/server/db.server.js`) and `context.user`.
- `src/lib/auth-middleware.js`: sends the Supabase access token with each server call;
  `requireUser` / `optionalUser` resolve the visitor on the server.
- `src/lib/server/*.server.js`: server-only code (service role key). Import it from server
  functions with a dynamic `import()` so it never reaches the browser.
- `src/lib/supabaseClient.js`: browser client, used only for sign-in, MFA and signed uploads.
- `src/lib/AuthContext.jsx`: `useAuth()` session state.
- `supabase/migrations/`: schema. Every table has RLS on and no policies; never add
  public policies — go through server functions.

## Rules

- Never put the service role key in client code or commit `.env`.
- Keep staff checks (`assertStaff` / `assertAdmin`) in every ops server function.
