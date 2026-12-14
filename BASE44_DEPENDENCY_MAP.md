# Nawras Logistics — where the app depends on Base44

Copied from Base44 app `6b202e64e51c38abfb81e512` on 2026-12-14 (git commit b8091f5, 182 files).
Framework: TanStack Start (React 19, Vite, SSR on Cloudflare Workers). Nothing in Base44 was changed.

## 1. Build and hosting
- `vite.config.js` uses `@base44/vite-plugin` (editor helpers, analytics, visual edit). Safe to remove.
- `src/routes/__root.jsx` imports `Base44Scripts` from `base44:document` (comes from that plugin).
- `wrangler.jsonc` + `@cloudflare/vite-plugin`: the server runs as a Cloudflare Worker. This is not Base44; it can stay.
- `base44/config.jsonc`, `AGENTS.md`, `CLAUDE.md`, `.npmrc`: Base44 editor files only.

## 2. The SDK client
- `src/api/base44Client.js` and `src/lib/app-params.js` build the browser client from `VITE_BASE44_APP_ID`, `VITE_BASE44_APP_BASE_URL`, `VITE_BASE44_FUNCTIONS_VERSION`.
- `src/lib/auth-middleware.js` gives every server function `context.getBase44()` (the visitor) and `.asServiceRole` (admin access).
- 29 server functions use it: 5 in `src/lib/server-fns.js` (public tracking, portal), 24 in `src/lib/ops-fns.js` (operations dashboard).

## 3. Data (entities) — 11 tables, schemas in `base44/entities/*.jsonc`
Shipment, ShipmentEvent, Facility, Driver, Customer, SavedAddress, Notification, SupportTicket, AuditLog, AppSettings, User.
Calls used: list, filter, get, create, update, delete, count, deleteMany, updateMany, and `aggregate` (group by status, service type, city, and by month — reports page).
Access rules (RLS): most tables admin-only; Notification by `user_email`; SavedAddress and SupportTicket by owner (`created_by_id`); AppSettings readable by anyone. Server code mostly bypasses RLS with `asServiceRole` and checks roles itself (`src/lib/server/shared.server.js`: admin, staff roles "operations" and "driver").
Direct browser calls to entities: `useSiteSettings.js`, portal pages (addresses, index, profile, support), ops `shipments.$id.jsx`.

## 4. Sign-in (auth) — the biggest piece
Uses Base44's custom auth: email + password, register with email code (OTP), resend code, forgot/reset password, Google sign-in (`loginWithProvider`), MFA setup and challenge, consent page, `auth.me`, `updateMe`, `logout`, invite user (`users.inviteUser`, team page).
Files: `src/lib/AuthContext.jsx`, `authMfa.js`, `authMfaFlow.js`, `authReturnTo.js`, `src/components/auth/*`, `src/routes/login|register|mfa|forgot-password|reset-password.jsx`, `_authed.jsx`.
Note: user passwords live inside Base44 and cannot be exported. Moved users will need a "set a new password" email.

## 5. Files
`integrations.Core.UploadPrivateFile` and `CreateFileSignedUrl` — shipment documents on the ops shipment page.
`media.base44.com` image resizing rule in `src/components/ui/image-helpers.js` (harmless if no Base44 images are used).

## 6. Not used
`src/lib/ai.server.js` (Base44 AI gateway) is in the template but nothing calls it. No backend functions folder, no email sending, no LLM calls.

## 7. Data still on Base44
The records themselves (shipments, customers, etc.) are not in this code. They need a one-time export before switching.
