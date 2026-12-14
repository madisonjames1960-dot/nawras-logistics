import { getSupabaseAdmin } from "@/lib/server/supabase.server";

// Adds a staff member. A new address gets an account and a one-time link to set a
// password, which the admin can send by email, WhatsApp or any other way. An
// address that already has an account just gets the new staff role; if that person
// has never signed in (their first link expired), they get a fresh link too.
const linkFor = (origin, tokenHash, type) =>
  tokenHash ? `${origin}/reset-password?token_hash=${encodeURIComponent(tokenHash)}&type=${type}&staff=1` : null;

export async function inviteUser({ email, fullName, staffRole, origin }) {
  const supabase = getSupabaseAdmin();

  const { data: existing } = await supabase.from("profiles").select("id").eq("email", email).maybeSingle();
  if (existing) {
    const { error } = await supabase.from("profiles").update({ staff_role: staffRole }).eq("id", existing.id);
    if (error) throw new Error(error.message);
    const { data: authUser } = await supabase.auth.admin.getUserById(existing.id);
    if (authUser?.user && !authUser.user.last_sign_in_at) {
      const { data: fresh } = await supabase.auth.admin.generateLink({ type: "recovery", email });
      return { userId: existing.id, existing: false, link: linkFor(origin, fresh?.properties?.hashed_token, "recovery") };
    }
    return { userId: existing.id, existing: true };
  }

  const { data, error } = await supabase.auth.admin.generateLink({
    type: "invite",
    email,
    options: { data: { full_name: fullName || "" } },
  });
  if (error) throw Object.assign(new Error(error.message), { status: 400 });

  const userId = data.user?.id;
  if (userId) {
    await supabase
      .from("profiles")
      .upsert({ id: userId, email, full_name: fullName || "", staff_role: staffRole });
  }
  return { userId, existing: false, link: linkFor(origin, data.properties?.hashed_token, "invite") };
}
