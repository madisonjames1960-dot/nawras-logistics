import { Loader2, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabaseClient";

const inputClass =
  "mt-1.5 h-10 w-40 border border-border bg-white px-3 text-center font-mono text-[15px] tracking-[0.3em] outline-none focus:border-brand-navy";

// Two-step sign-in with an authenticator app (Google Authenticator, Microsoft
// Authenticator, 1Password and the like). Turning it on asks for a code at every sign-in.
export function TwoStepCard() {
  const [factor, setFactor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [setup, setSetup] = useState(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    try {
      const { data } = await getSupabase().auth.mfa.listFactors();
      setFactor((data?.totp ?? []).find((f) => f.status === "verified") ?? null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const start = async () => {
    setError("");
    setBusy(true);
    try {
      const supabase = getSupabase();
      // Clear any half-finished setup first, so a second try does not fail on a duplicate.
      const { data } = await supabase.auth.mfa.listFactors();
      for (const f of data?.all ?? []) {
        if (f.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
      const { data: enrolled, error: enrollError } = await supabase.auth.mfa.enroll({
        factorType: "totp",
        friendlyName: `Authenticator ${new Date().toISOString().slice(0, 10)}`,
      });
      if (enrollError) throw enrollError;
      setSetup({ id: enrolled.id, qr: enrolled.totp.qr_code, secret: enrolled.totp.secret });
    } catch (err) {
      setError(err.message || "Could not start the setup.");
    } finally {
      setBusy(false);
    }
  };

  const confirm = async (event) => {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      const { error: verifyError } = await getSupabase().auth.mfa.challengeAndVerify({ factorId: setup.id, code });
      if (verifyError) throw new Error("That code didn't work. Try the newest code in your app.");
      setSetup(null);
      setCode("");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const turnOff = async () => {
    if (!window.confirm("Turn off two-step sign-in?")) return;
    setError("");
    setBusy(true);
    try {
      const { error: offError } = await getSupabase().auth.mfa.unenroll({ factorId: factor.id });
      if (offError) throw offError;
      await getSupabase().auth.refreshSession();
      await load();
    } catch (err) {
      setError(err.message || "Could not turn it off.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="border border-border bg-white p-6">
      <div className="flex items-start gap-3">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-orange" />
        <div className="flex-1">
          <h2 className="text-[14px] font-bold text-brand-navy">Two-step sign-in</h2>
          <p className="mt-1 text-[12.5px] text-muted-foreground">
            Ask for a code from an authenticator app each time you sign in.
          </p>

          {loading ? (
            <Loader2 className="mt-4 h-4 w-4 animate-spin text-muted-foreground" />
          ) : setup ? (
            <form onSubmit={confirm} className="mt-4 space-y-3">
              <p className="text-[12.5px] text-foreground">
                Scan this with your authenticator app, then enter the 6-digit code it shows.
              </p>
              <img src={setup.qr} alt="Authenticator QR code" className="h-44 w-44 border border-border" />
              <p className="text-[11px] text-muted-foreground">
                Can't scan? Enter this key: <span className="select-all font-mono" dir="ltr">{setup.secret}</span>
              </p>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                inputMode="numeric"
                autoComplete="one-time-code"
                className={inputClass}
                dir="ltr"
                aria-label="6-digit code"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={busy || code.length < 6}
                  className="inline-flex items-center gap-2 bg-brand-orange px-4 py-2 text-[12px] font-semibold text-white disabled:opacity-60"
                >
                  {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                  Turn on
                </button>
                <button
                  type="button"
                  onClick={() => setSetup(null)}
                  className="border border-border px-4 py-2 text-[12px] font-semibold text-brand-navy"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : factor ? (
            <div className="mt-4 flex items-center gap-3">
              <span className="text-[12.5px] font-semibold text-emerald-700">On</span>
              <button
                type="button"
                onClick={turnOff}
                disabled={busy}
                className="border border-border px-4 py-2 text-[12px] font-semibold text-red-600 disabled:opacity-60"
              >
                Turn off
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={start}
              disabled={busy}
              className="mt-4 inline-flex items-center gap-2 border border-brand-navy px-4 py-2 text-[12px] font-semibold text-brand-navy disabled:opacity-60"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              Set up
            </button>
          )}
          {error ? <p className="mt-3 text-[12px] font-semibold text-red-600">{error}</p> : null}
        </div>
      </div>
    </section>
  );
}
