import { queryOptions, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useMemo } from "react";
import { getSupabase } from "@/lib/supabaseClient";
import { getMe } from "@/lib/portal-fns";
import { currentUrl } from "@/lib/authReturnTo";

function isUnauthorized(err) {
  return err?.status === 401 || err?.code === "UNAUTHORIZED" || /unauthori[sz]ed/i.test(err?.message ?? "");
}

/**
 * The visitor, resolved once per page load and cached in the router's QueryClient:
 * the login gate (src/components/auth/AuthGate.jsx) reads it with
 * `context.queryClient.ensureQueryData(authQuery)`, components with `useAuth()`.
 * Resolves to `{ user, error }`. A visitor with no Supabase session is `{ user: null, error: null }`;
 * one who still has to enter their two-step code gets `error.type === "mfa_required"`.
 * A real outage rejects instead, so it is never cached as "signed out".
 */
export const authQuery = queryOptions({
  queryKey: ["auth", "me"],
  queryFn: async () => {
    if (typeof window === "undefined") return { user: null, error: null };
    let supabase;
    try {
      supabase = getSupabase();
    } catch {
      return { user: null, error: null };
    }
    const { data } = await supabase.auth.getSession();
    if (!data.session) return { user: null, error: null };

    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal?.nextLevel === "aal2" && aal?.currentLevel !== "aal2") {
      return { user: null, error: { type: "mfa_required", message: "Enter your two-step code" } };
    }
    try {
      return { user: await getMe(), error: null };
    } catch (err) {
      if (isUnauthorized(err)) return { user: null, error: null };
      throw err;
    }
  },
  staleTime: Infinity,
  retry: false,
});

const AuthContext = createContext(null);

/**
 * Client-side session state. The server renders every page anonymously and the
 * query only runs in the browser after hydration, so the first client render
 * matches the server markup. Gate user-specific UI on `isLoadingAuth`.
 */
export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const { data, error, isPending } = useQuery(authQuery);

  // Keep the cached visitor in step with sign-ins and sign-outs (also in other tabs).
  useEffect(() => {
    let supabase;
    try {
      supabase = getSupabase();
    } catch {
      return undefined;
    }
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (["SIGNED_IN", "SIGNED_OUT", "USER_UPDATED", "MFA_CHALLENGE_VERIFIED"].includes(event)) {
        queryClient.invalidateQueries({ queryKey: authQuery.queryKey });
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [queryClient]);

  const value = useMemo(
    () => ({
      user: data?.user ?? null,
      isAuthenticated: !!data?.user,
      isLoadingAuth: isPending,
      authError: data?.error ?? (error ? { type: "unknown", message: error.message ?? "Failed to load session" } : null),
      refresh: () => queryClient.fetchQuery({ ...authQuery, staleTime: 0 }),
      logout: async () => {
        queryClient.setQueryData(authQuery.queryKey, { user: null, error: null });
        try {
          await getSupabase().auth.signOut();
        } catch {
          // already signed out
        }
        window.location.assign("/");
      },
      navigateToLogin: () => {
        window.location.assign(`/login?returnTo=${encodeURIComponent(currentUrl())}`);
      },
    }),
    [data, error, isPending, queryClient],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
