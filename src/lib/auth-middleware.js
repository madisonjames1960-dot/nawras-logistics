import { createMiddleware } from "@tanstack/react-start";
import { getRequest, setResponseStatus } from "@tanstack/react-start/server";
import { getAccessToken } from "@/lib/supabaseClient";

// Server-only helpers are loaded lazily so they never end up in the browser bundle.
const serverDb = async (actor) => (await import("@/lib/server/db.server")).createDb(actor);
const serverAuth = async () => import("@/lib/server/auth.server");

// Applied to every server function by src/start.js: the browser sends the visitor's
// Supabase access token, and handlers get `context.getDb()`, the server's data layer.
export const authMiddleware = createMiddleware({ type: "function" })
  .client(async ({ next }) => {
    const token = await getAccessToken();
    return next({ headers: token ? { Authorization: `Bearer ${token}` } : {} });
  })
  .server(async ({ next }) => {
    const db = await serverDb(null);
    return next({ context: { getDb: () => db } });
  });

// Applied to every request by src/start.js, so a server route handler gets `context.getDb()` too.
export const dbRequestMiddleware = createMiddleware({ type: "request" }).server(async ({ next }) => {
  const db = await serverDb(null);
  return next({ context: { getDb: () => db } });
});

function bearer(request) {
  const header = request?.headers?.get("authorization") ?? "";
  return header.toLowerCase().startsWith("bearer ") ? header.slice(7).trim() : "";
}

// Rejects anonymous callers and sets `context.user` (the profile: id, email, full_name,
// role, staff_role, phone, company). `context.getDb()` then stamps that user on new records.
export const requireUser = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const { userFromToken } = await serverAuth();
  const user = await userFromToken(bearer(getRequest()));
  if (!user) {
    setResponseStatus(401);
    throw Object.assign(new Error("Unauthorized"), { status: 401, code: "UNAUTHORIZED" });
  }
  const db = await serverDb(user);
  return next({ context: { user, getDb: () => db } });
});

// Like requireUser, but lets anonymous callers through with `context.user` = null.
export const optionalUser = createMiddleware({ type: "function" }).server(async ({ next }) => {
  const { userFromToken } = await serverAuth();
  const token = bearer(getRequest());
  const user = token ? await userFromToken(token) : null;
  const db = await serverDb(user);
  return next({ context: { user, getDb: () => db } });
});

// The same as requireUser for a server route under src/routes/api/*.
export const requireUserRoute = createMiddleware({ type: "request" }).server(async ({ next, request }) => {
  const { userFromToken } = await serverAuth();
  const user = await userFromToken(bearer(request));
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const db = await serverDb(user);
  return next({ context: { user, getDb: () => db } });
});
