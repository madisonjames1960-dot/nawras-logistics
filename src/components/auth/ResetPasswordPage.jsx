import { Link } from "@tanstack/react-router";
import { AlertTriangle, Loader2, Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, SubmitButton } from "@/components/auth/parts";
import { PasswordRequirements } from "@/components/auth/PasswordPolicy";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getSupabase } from "@/lib/supabaseClient";
import { authMessage } from "@/lib/authFlow";
import { DEFAULT_POLICY, passwordRules, UNMET_POLICY_MESSAGE } from "@/lib/passwordPolicy";

const LINK_TYPES = new Set(["invite", "recovery", "email", "signup", "magiclink"]);

/**
 * The /reset-password page. Two kinds of link land here:
 *  - a staff invite (or any link) with ?token_hash=…&type=invite|recovery, made by the dashboard;
 *  - Supabase's own password-reset email, which signs the visitor in through the URL hash.
 * Either way the visitor ends up signed in and chooses a password.
 */
export function ResetPasswordPage() {
  const [state, setState] = useState("checking");
  const [isInvite, setIsInvite] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const rules = passwordRules(DEFAULT_POLICY, password);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const supabase = getSupabase();
        const params = new URLSearchParams(window.location.search);
        const tokenHash = params.get("token_hash");
        const type = params.get("type");
        if (tokenHash && LINK_TYPES.has(type)) {
          const { error: verifyError } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
          // The one-time link is spent: drop it from the address bar.
          window.history.replaceState(null, "", window.location.pathname);
          if (verifyError) throw verifyError;
          if (active) setIsInvite(type === "invite" || params.get("staff") === "1");
        }
        const { data } = await supabase.auth.getSession();
        if (active) setState(data.session ? "ready" : "invalid");
      } catch {
        if (active) setState("invalid");
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!rules.every((rule) => rule.met)) {
      setError(UNMET_POLICY_MESSAGE);
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setBusy(true);
    try {
      const { error: updateError } = await getSupabase().auth.updateUser({ password });
      if (updateError) throw updateError;
      window.location.href = isInvite ? "/ops" : "/portal";
    } catch (err) {
      setError(authMessage(err, "Failed to set the password"));
      setBusy(false);
    }
  }

  if (state === "checking") {
    return (
      <AuthLayout icon={Lock} title="One moment" subtitle="Checking your link">
        <div className="flex justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" aria-hidden="true" />
        </div>
      </AuthLayout>
    );
  }

  if (state === "invalid") {
    return (
      <AuthLayout
        icon={AlertTriangle}
        title="Link not valid"
        subtitle="This link has expired or was already used"
        footer={
          <Link to="/forgot-password" className="font-medium text-primary hover:underline">
            Request a new link
          </Link>
        }
      >
        <p className="text-center text-sm text-foreground">
          Request a new password reset email, or ask your manager to send a new invite.
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      icon={Lock}
      title={isInvite ? "Welcome to the team" : "New password"}
      subtitle={isInvite ? "Choose a password for your staff account" : "Enter your new password below"}
    >
      <AuthError>{error}</AuthError>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="reset-password">New password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="reset-password" type="password" autoComplete="new-password" autoFocus placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 pl-10" aria-describedby="reset-password-requirements" required />
          </div>
          <PasswordRequirements id="reset-password-requirements" rules={rules} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="reset-confirm">Confirm password</Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="reset-confirm" type="password" autoComplete="new-password" placeholder="••••••••" value={confirm} onChange={(e) => setConfirm(e.target.value)} className="h-12 pl-10" required />
          </div>
        </div>
        <SubmitButton busy={busy} busyLabel="Saving...">
          Save password
        </SubmitButton>
      </form>
    </AuthLayout>
  );
}
