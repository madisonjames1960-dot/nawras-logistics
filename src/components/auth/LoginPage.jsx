import { Lock, LogIn, Mail, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, AuthLink, GoogleButton, OrDivider, SubmitButton } from "@/components/auth/parts";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { getSupabase } from "@/lib/supabaseClient";
import { authMessage, needsSecondStep, verifyTotp } from "@/lib/authFlow";
import { safeReturnTo } from "@/lib/authReturnTo";

// The /login page. ?returnTo= is where the visitor goes after signing in.
// Accounts with two-step sign-in on get a second screen for their authenticator code.
export function LoginPage() {
  const returnTo = safeReturnTo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState("form");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Someone already signed in who still owes the code (sent here by the login gate).
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { data } = await getSupabase().auth.getSession();
        if (!data.session || !active) return;
        if (await needsSecondStep()) setStep("code");
        else window.location.replace(returnTo);
      } catch {
        // not configured or signed out: show the form
      }
    })();
    return () => {
      active = false;
    };
  }, [returnTo]);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { error: signInError } = await getSupabase().auth.signInWithPassword({ email: email.trim(), password });
      if (signInError) throw signInError;
      if (await needsSecondStep()) {
        setStep("code");
        setBusy(false);
        return;
      }
      window.location.href = returnTo;
    } catch (err) {
      setError(authMessage(err, "Wrong email or password."));
      setBusy(false);
    }
  }

  async function submitCode(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await verifyTotp(code);
      window.location.href = returnTo;
    } catch (err) {
      setError(err.message);
      setCode("");
      setBusy(false);
    }
  }

  async function cancelCode() {
    await getSupabase().auth.signOut().catch(() => {});
    setStep("form");
    setCode("");
    setError("");
  }

  if (step === "code") {
    return (
      <AuthLayout icon={ShieldCheck} title="Two-step sign-in" subtitle="Enter the 6-digit code from your authenticator app">
        <AuthError>{error}</AuthError>
        <form onSubmit={submitCode}>
          <div className="mb-6 flex justify-center">
            <InputOTP maxLength={6} value={code} onChange={setCode} autoFocus autoComplete="one-time-code">
              <InputOTPGroup>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <InputOTPSlot key={i} index={i} />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>
          <SubmitButton busy={busy} busyLabel="Checking..." disabled={busy || code.length < 6}>
            Continue
          </SubmitButton>
        </form>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          <button type="button" onClick={cancelCode} className="font-medium text-primary hover:underline">
            Use a different account
          </button>
        </p>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout icon={LogIn} title="Welcome back" subtitle="Log in to your account">
      <GoogleButton returnTo={returnTo} onError={setError} />
      <OrDivider />
      <AuthError>{error}</AuthError>
      <form onSubmit={submit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="login-email">Email</Label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="login-email" type="email" autoComplete="email" autoFocus placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 pl-10" required />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="login-password">Password</Label>
            <AuthLink to="/forgot-password" returnTo={returnTo} className="text-xs text-primary hover:underline">
              Forgot password?
            </AuthLink>
          </div>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input id="login-password" type="password" autoComplete="current-password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 pl-10" required />
          </div>
        </div>
        <SubmitButton busy={busy} busyLabel="Logging in...">
          Log in
        </SubmitButton>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        Don't have an account?{" "}
        <AuthLink to="/register" returnTo={returnTo}>
          Create one
        </AuthLink>
      </p>
    </AuthLayout>
  );
}
