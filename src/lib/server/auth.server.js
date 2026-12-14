import { getSupabaseAdmin } from "@/lib/server/supabase.server";

function decodeClaims(token) {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(Buffer.from(payload.replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("utf8"));
  } catch {
    return {};
  }
}

// Checks a Supabase access token and returns the user's profile, or null.
// A user who has set up an authenticator app must have passed that second step.
export async function userFromToken(token) {
  if (!token) return null;
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) return null;
  const authUser = data.user;

  const hasVerifiedFactor = (authUser.factors ?? []).some((factor) => factor.status === "verified");
  if (hasVerifiedFactor && decodeClaims(token).aal !== "aal2") return null;

  let { data: profile } = await supabase.from("profiles").select("*").eq("id", authUser.id).maybeSingle();
  if (!profile) {
    const inserted = await supabase
      .from("profiles")
      .upsert({ id: authUser.id, email: (authUser.email ?? "").toLowerCase(), full_name: authUser.user_metadata?.full_name ?? "" })
      .select("*")
      .single();
    profile = inserted.data;
  }
  if (!profile) return null;
  return {
    id: profile.id,
    email: profile.email || (authUser.email ?? "").toLowerCase(),
    full_name: profile.full_name,
    role: profile.role,
    staff_role: profile.staff_role,
    phone: profile.phone,
    company: profile.company,
    created_date: profile.created_date,
    mfa_enabled: hasVerifiedFactor,
  };
}
