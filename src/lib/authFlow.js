import { getSupabase } from "@/lib/supabaseClient";

// True when the signed-in account has two-step sign-in on and the code is still owed.
export async function needsSecondStep() {
  const { data } = await getSupabase().auth.mfa.getAuthenticatorAssuranceLevel();
  return data?.nextLevel === "aal2" && data?.currentLevel !== "aal2";
}

// Checks a 6-digit authenticator code for the signed-in account.
export async function verifyTotp(code) {
  const supabase = getSupabase();
  const { data, error } = await supabase.auth.mfa.listFactors();
  if (error) throw error;
  const factor = (data?.totp ?? []).find((f) => f.status === "verified");
  if (!factor) throw new Error("No authenticator app is set up for this account.");
  const { error: verifyError } = await supabase.auth.mfa.challengeAndVerify({ factorId: factor.id, code });
  if (verifyError) throw new Error("That code didn't work. Check the time on your phone and try again.");
}

export async function signInWithGoogle(returnTo) {
  const redirectTo = `${window.location.origin}${returnTo && returnTo !== "/" ? returnTo : "/portal"}`;
  const { error } = await getSupabase().auth.signInWithOAuth({ provider: "google", options: { redirectTo } });
  if (error) throw error;
}

// Friendlier words for the errors people hit most.
export function authMessage(err, fallback) {
  const msg = err?.message || "";
  if (/invalid login credentials/i.test(msg)) return "Wrong email or password.";
  if (/email not confirmed/i.test(msg)) return "Please confirm your email first. Check your inbox for the link.";
  if (/not configured yet/i.test(msg)) return msg;
  return msg || fallback;
}
