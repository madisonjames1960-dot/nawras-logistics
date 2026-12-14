import { getSupabaseAdmin } from "@/lib/server/supabase.server";

// Makes an account that is confirmed from the start, so the customer can sign in
// without an email step. Turn on REQUIRE_EMAIL_CONFIRMATION once email sending works.
export async function registerWithoutEmail({ email, password, fullName }) {
  if (process.env.REQUIRE_EMAIL_CONFIRMATION === "true") {
    throw Object.assign(new Error("Sign up with email confirmation instead."), { status: 400 });
  }
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName || "" },
  });
  if (error) {
    const taken = /already|registered|exists/i.test(error.message);
    throw Object.assign(new Error(taken ? "An account with this email already exists. Log in instead." : error.message), {
      status: 400,
    });
  }
  return { ok: true, id: data.user?.id };
}
