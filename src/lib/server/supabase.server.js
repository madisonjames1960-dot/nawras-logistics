import { createClient } from "@supabase/supabase-js";

// The server's Supabase client. The NAWRAS_LOGISTICS_* names are the ones Vercel's
// Supabase integration adds when the database is connected to the project. It uses the service role key, which bypasses the
// database's access rules, so it must only ever run on the server. Every server
// function checks who is calling before it reads or writes anything.
const env = (...names) => names.map((name) => process.env[name]).find(Boolean) ?? "";

let admin;

export function getSupabaseAdmin() {
  if (admin) return admin;
  const url = env(
    "SUPABASE_URL",
    "NAWRAS_LOGISTICS_SUPABASE_URL",
    "VITE_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_URL",
  );
  const key = env(
    "SUPABASE_SERVICE_ROLE_KEY",
    "NAWRAS_LOGISTICS_SUPABASE_SERVICE_ROLE_KEY",
    "SUPABASE_SECRET_KEY",
    "NAWRAS_LOGISTICS_SUPABASE_SECRET_KEY",
  );
  if (!url || !key) {
    throw Object.assign(new Error("The server is missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY."), { status: 500 });
  }
  admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  return admin;
}

export const DOCUMENTS_BUCKET = "shipment-documents";
