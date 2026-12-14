import { createClient } from "@supabase/supabase-js";

// Public settings baked in at build time by vite.config.js.
// eslint-disable-next-line no-undef
export const publicConfig = typeof __PUBLIC_CONFIG__ === "undefined" ? {} : __PUBLIC_CONFIG__;

let client;

// The browser's Supabase client. It is used only for signing in and out and for
// the session token; app data always goes through the server functions.
export function getSupabase() {
  if (typeof window === "undefined") return null;
  if (client) return client;
  if (!publicConfig.supabaseUrl || !publicConfig.supabaseAnonKey) {
    throw new Error("Sign-in is not configured yet: the Supabase URL and anon key are missing.");
  }
  client = createClient(publicConfig.supabaseUrl, publicConfig.supabaseAnonKey, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, flowType: "implicit" },
  });
  return client;
}

// The current access token, or null when signed out.
export async function getAccessToken() {
  if (typeof window === "undefined") return null;
  let supabase;
  try {
    supabase = getSupabase();
  } catch {
    return null;
  }
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}
