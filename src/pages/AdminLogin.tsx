import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Mail, Lock, KeyRound, Check, AlertTriangle, Loader2, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

type Step = "credentials" | "role" | "pin" | "done";

const STEPS: { key: Step; label: string }[] = [
  { key: "credentials", label: "Sign in" },
  { key: "role", label: "Verify role" },
  { key: "pin", label: "Admin PIN" },
  { key: "done", label: "Enter dashboard" },
];

export default function AdminLogin() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pin, setPin] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [shake, setShake] = useState(false);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [locked, setLocked] = useState(false);
  const pinRef = useRef<HTMLInputElement>(null);

  // If already fully authenticated (session + admin + valid pin token), skip ahead
  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return;
      const { data: isAdmin } = await supabase.rpc("has_role", {
        _user_id: session.user.id,
        _role: "admin",
      });
      if (!isAdmin) return;
      const token = sessionStorage.getItem("dtx_admin_auth");
      if (token) {
        const { data: ok } = await (supabase.rpc as any)("validate_admin_pin_session", { p_token: token });
        if (ok === true) {
          navigate("/admin", { replace: true });
          return;
        }
      }
      setStep("pin");
      setTimeout(() => pinRef.current?.focus(), 50);
    })();
  }, [navigate]);

  const triggerShake = () => {
    setShake(true);
    setTimeout(() => setShake(false), 500);
  };

  const handleCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      const { error: signErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signErr) {
        setError(signErr.message);
        triggerShake();
        return;
      }
      setStep("role");
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setError("Could not load user.");
        setStep("credentials");
        return;
      }
      const { data: isAdmin } = await supabase.rpc("has_role", {
        _user_id: user.id,
        _role: "admin",
      });
      if (!isAdmin) {
        setError("This account does not have admin access.");
        await supabase.auth.signOut();
        setStep("credentials");
        triggerShake();
        return;
      }
      setStep("pin");
      setTimeout(() => pinRef.current?.focus(), 50);
    } catch (err: any) {
      setError(err?.message || "Sign in failed");
      setStep("credentials");
    } finally {
      setLoading(false);
    }
  };

  const handlePin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || locked || !pin.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const { data, error: fnError } = await supabase.functions.invoke("verify-admin-pin", {
        body: { pin },
      });
      if (fnError) {
        let parsed: any = {};
        try {
          parsed = JSON.parse((fnError as any).context?.body || "{}");
        } catch {}
        if (parsed.locked) {
          setLocked(true);
          setError("Too many attempts. Please wait 15 minutes.");
        } else {
          setError(parsed.error || "Verification failed");
          if (parsed.remaining_attempts !== undefined) setRemaining(parsed.remaining_attempts);
          triggerShake();
        }
        setPin("");
        return;
      }
      if (data?.success) {
        sessionStorage.setItem("dtx_admin_auth", data.session_token);
        setStep("done");
        setTimeout(() => navigate("/admin", { replace: true }), 700);
      } else if (data?.locked) {
        setLocked(true);
        setError("Too many attempts. Please wait 15 minutes.");
      } else {
        setError(data?.error || "Invalid PIN");
        if (data?.remaining_attempts !== undefined) setRemaining(data.remaining_attempts);
        setPin("");
        triggerShake();
      }
    } catch (err: any) {
      setError(err?.message || "Connection error");
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = async () => {
    if (!email.trim()) {
      setError("Enter your admin email first");
      return;
    }
    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      const { error: rErr } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}`,
      });
      if (rErr) throw rErr;
      setInfo("Password reset email sent — check your inbox.");
    } catch (err: any) {
      setError(err?.message || "Could not send reset email");
    } finally {
      setLoading(false);
    }
  };

  const stepIndex = STEPS.findIndex((s) => s.key === step);

  return (
    <div className="adm-root min-h-screen flex items-center justify-center px-4 py-10">
      <style>{ADM_CSS}</style>

      {/* Ambient emerald + gold wash */}
      <div aria-hidden="true" className="adm-glow" />

      <div className="relative w-full max-w-md adm-rise">
        {/* Header */}
        <div className="flex flex-col items-center mb-8">
          <div className="adm-crest h-16 w-16 rounded-2xl flex items-center justify-center mb-4">
            <Shield className="h-8 w-8 adm-gold-text" />
          </div>
          <h1 className="text-xl font-extrabold text-white tracking-tight">
            <span className="adm-gold-text">C7 Winners</span> Admin
          </h1>
          <p className="text-[11px] text-white/45 mt-1 tracking-wide">Secure multi-step authentication</p>
        </div>

        {/* Stepper */}
        <div className="mb-6 px-1">
          <div className="flex items-center justify-between">
            {STEPS.map((s, i) => {
              const completed = i < stepIndex || step === "done";
              const active = i === stepIndex && step !== "done";
              return (
                <div key={s.key} className="flex items-center flex-1 last:flex-none">
                  <div className="flex flex-col items-center gap-1.5">
                    <div
                      className="h-7 w-7 rounded-full flex items-center justify-center text-[11px] font-bold transition-all"
                      style={{
                        background: completed
                          ? "linear-gradient(180deg,#37e29a,#159861)"
                          : active
                          ? "linear-gradient(180deg,#ffd24d,#e0a514)"
                          : "rgba(0,0,0,0.35)",
                        color: completed || active ? "#06180f" : "rgba(255,255,255,0.4)",
                        border: active ? "1px solid rgba(255,231,160,0.85)" : "1px solid rgba(255,214,120,0.12)",
                        boxShadow: active ? "0 0 14px rgba(240,201,74,0.5)" : "none",
                      }}
                    >
                      {completed ? <Check className="h-3.5 w-3.5" /> : i + 1}
                    </div>
                    <span
                      className="text-[10px] font-semibold tracking-wide text-center"
                      style={{ color: completed || active ? "rgba(255,255,255,0.85)" : "rgba(255,255,255,0.3)" }}
                    >
                      {s.label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div
                      className="flex-1 h-px mx-2 mt-[-14px]"
                      style={{
                        background: completed
                          ? "linear-gradient(90deg, #37e29a, #e0a514)"
                          : "rgba(255,214,120,0.12)",
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Card */}
        <div
          className={`adm-card rounded-2xl p-7 ${shake ? "adm-shake" : ""} ${error ? "adm-card-err" : ""}`}
        >
            {step === "credentials" && (
              <form onSubmit={handleCredentials} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-semibold text-white/60 mb-1.5 tracking-wide uppercase">
                    Admin Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                    <input
                      type="email"
                      autoComplete="username"
                      autoFocus
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="admin@example.com"
                      disabled={loading}
                      className="adm-input w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder:text-white/25 focus:outline-none disabled:opacity-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-white/60 mb-1.5 tracking-wide uppercase">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                    <input
                      type="password"
                      autoComplete="current-password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      disabled={loading}
                      className="adm-input w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder:text-white/25 focus:outline-none disabled:opacity-50"
                    />
                  </div>
                </div>

                {error && (
                  <p className="adm-alert adm-alert-err" role="alert" aria-live="assertive">
                    <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> {error}
                  </p>
                )}
                {info && (
                  <p className="adm-alert adm-alert-ok" role="status" aria-live="polite">
                    <Check className="h-3.5 w-3.5 shrink-0" /> {info}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading || !email.trim() || !password}
                  aria-busy={loading}
                  className="adm-gold-btn w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Signing in…
                    </>
                  ) : (
                    <>
                      Continue <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleForgot}
                  disabled={loading}
                  className="adm-link block w-full text-center text-[11px] text-white/50 hover:text-white/85 transition-colors disabled:opacity-50"
                >
                  Forgot password?
                </button>
              </form>
            )}

            {step === "role" && (
              <div className="flex flex-col items-center py-7 gap-3" role="status" aria-live="polite">
                <Loader2 className="h-8 w-8 animate-spin adm-gold-text" />
                <p className="text-sm text-white/65">Verifying admin role…</p>
              </div>
            )}

            {step === "pin" && (
              <form onSubmit={handlePin} className="space-y-4">
                <div className="text-center mb-2">
                  <p className="text-sm font-bold text-white">Enter Admin PIN</p>
                  <p className="text-[11px] text-white/45 mt-0.5">Final security step before the dashboard</p>
                </div>

                {locked ? (
                  <div className="flex flex-col items-center gap-3 py-4" role="alert">
                    <AlertTriangle className="h-8 w-8 text-red-400" />
                    <p className="text-center text-sm text-red-400 font-semibold">Too many failed attempts</p>
                    <p className="text-center text-xs text-white/35">Please wait 15 minutes before retrying.</p>
                  </div>
                ) : (
                  <>
                    <div className="relative">
                      <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                      <input
                        ref={pinRef}
                        type="password"
                        inputMode="numeric"
                        value={pin}
                        onChange={(e) => setPin(e.target.value)}
                        placeholder="Admin code"
                        disabled={loading}
                        aria-label="Admin PIN"
                        className={`adm-input adm-input-pin w-full pl-10 pr-4 py-3 rounded-xl text-sm font-mono text-white placeholder:text-white/25 focus:outline-none disabled:opacity-50 ${error ? "adm-input-err" : ""}`}
                      />
                    </div>

                    {error && (
                      <div className="text-center" role="alert" aria-live="assertive">
                        <p className="text-xs font-semibold" style={{ color: "#ff8fa0" }}>{error}</p>
                        {remaining !== null && remaining > 0 && (
                          <p className="text-[10px] text-white/35 mt-1">
                            {remaining} attempt{remaining !== 1 ? "s" : ""} remaining
                          </p>
                        )}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading || !pin.trim()}
                      aria-busy={loading}
                      className="adm-gold-btn w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" /> Verifying…
                        </>
                      ) : (
                        <>
                          Unlock dashboard <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </>
                )}
              </form>
            )}

            {step === "done" && (
              <div className="flex flex-col items-center py-8 gap-3" role="status" aria-live="polite">
                <div className="adm-done h-12 w-12 rounded-full flex items-center justify-center">
                  <Check className="h-6 w-6 text-black" />
                </div>
                <p className="text-sm font-bold text-white">Access granted</p>
                <p className="text-xs text-white/45">Redirecting to admin dashboard…</p>
              </div>
            )}
        </div>

        <p className="text-center text-[10px] text-white/25 mt-6 tracking-wide">
          🔒 Restricted area · All access attempts are logged
        </p>
      </div>
    </div>
  );
}

const ADM_CSS = `
.adm-root { position: relative; overflow: hidden; font-family: Inter, system-ui, sans-serif;
  background:
    radial-gradient(90% 55% at 50% -4%, rgba(240,201,74,0.12), transparent 46%),
    radial-gradient(120% 70% at 50% 0%, rgba(30,120,80,0.5), transparent 60%),
    linear-gradient(178deg, #103b28 0%, #08281a 44%, #030f0a 100%); }
.adm-glow { position: absolute; inset: 0; pointer-events: none; z-index: 0;
  background: radial-gradient(60% 40% at 50% 8%, rgba(240,201,74,0.08), transparent 70%); }
.adm-root > .relative { z-index: 1; }

.adm-rise { animation: adm-rise 420ms cubic-bezier(.21,1.02,.73,1) both; }
@keyframes adm-rise { 0% { opacity: 0; transform: translateY(8px); } 100% { opacity: 1; transform: translateY(0); } }

/* Gold crest tile for the shield */
.adm-crest {
  background: radial-gradient(120% 100% at 50% 8%, rgba(255,246,213,0.22), transparent 50%), rgba(240,201,74,0.08);
  border: 1px solid rgba(240,201,74,0.4);
  box-shadow: inset 0 1px 0 rgba(255,246,213,0.3), 0 0 22px -6px rgba(240,201,74,0.6); }

/* Gold-foil text (wordmark + shield) */
.adm-gold-text {
  background: linear-gradient(180deg, #f6e6b0 0%, #e8c15a 45%, #c68a2e 100%);
  -webkit-background-clip: text; background-clip: text;
  -webkit-text-fill-color: transparent; color: transparent;
  filter: drop-shadow(0 1px 0 rgba(0,0,0,0.35)); }

/* Card: gilt frame + warm halo over deep emerald glass */
.adm-card { position: relative;
  background: linear-gradient(180deg, rgba(18,73,47,0.92), rgba(11,50,32,0.95));
  border: 1.5px solid rgba(245,200,80,0.42);
  box-shadow:
    inset 0 1px 0 rgba(255,246,213,0.1),
    inset 0 0 30px -10px rgba(240,201,74,0.12),
    0 0 28px -10px rgba(240,201,74,0.4),
    0 24px 50px -22px rgba(0,0,0,0.85);
  transition: border-color .18s ease, box-shadow .18s ease; }
.adm-card-err { border-color: rgba(255,90,110,0.5);
  box-shadow: inset 0 1px 0 rgba(255,255,255,0.06), 0 0 26px -10px rgba(255,77,109,0.45), 0 24px 50px -22px rgba(0,0,0,0.85); }

/* Inputs: dark well + gold hairline, emerald+gold focus */
.adm-input { box-sizing: border-box; background: rgba(0,0,0,0.32);
  border: 1px solid rgba(255,214,120,0.24); transition: border-color .16s, box-shadow .16s; }
.adm-input:focus { border-color: rgba(240,201,74,0.7);
  box-shadow: 0 0 0 3px rgba(46,224,138,0.16), 0 0 16px -3px rgba(240,201,74,0.5); }
.adm-input-pin { letter-spacing: 3px; }
.adm-input-err { border-color: rgba(255,90,110,0.6) !important; }

/* Glossy gold 3D button (matches .c7p-btn-gold) */
.adm-gold-btn { color: #3a2600; border: none; cursor: pointer; min-height: 48px;
  text-shadow: 0 1px 0 rgba(255,255,255,0.45);
  background:
    radial-gradient(120% 100% at 50% 12%, rgba(255,255,255,0.72), transparent 52%),
    linear-gradient(180deg, #fff3c4 0%, #ffd24d 42%, #e0a514 100%);
  box-shadow: 0 4px 0 #a9760a, inset 0 2px 0 rgba(255,255,255,0.85),
    inset 0 -7px 12px rgba(138,100,16,0.35), 0 10px 20px -6px rgba(255,200,61,0.5);
  transition: transform .08s ease, filter .12s ease; }
.adm-gold-btn:not(:disabled):hover { filter: brightness(1.04); }
.adm-gold-btn:not(:disabled):active { transform: translateY(3px);
  box-shadow: 0 1px 0 #a9760a, inset 0 2px 0 rgba(255,255,255,0.8); }
.adm-gold-btn:disabled { opacity: .55; cursor: not-allowed; }

.adm-link { background: none; border: none; cursor: pointer; padding: 6px; font-family: inherit; }

/* Alerts */
.adm-alert { display: flex; align-items: center; gap: 7px; padding: 10px 12px; border-radius: 12px;
  font-size: 12px; font-weight: 600; margin: 0; }
.adm-alert-err { color: #ff8fa0; background: rgba(255,77,109,0.1); border: 1px solid rgba(255,77,109,0.32); }
.adm-alert-ok { color: #6bf5a3; background: rgba(46,224,138,0.1); border: 1px solid rgba(46,224,138,0.32); }

/* Success tick */
.adm-done { background: linear-gradient(180deg,#37e29a,#159861);
  box-shadow: 0 0 20px -4px rgba(46,224,138,0.7); }

/* Shake on error */
.adm-shake { animation: adm-shake .45s cubic-bezier(.36,.07,.19,.97) both; }
@keyframes adm-shake {
  10%,90% { transform: translateX(-1px); } 20%,80% { transform: translateX(2px); }
  30%,50%,70% { transform: translateX(-4px); } 40%,60% { transform: translateX(4px); } }

@media (prefers-reduced-motion: reduce) {
  .adm-rise, .adm-shake { animation: none !important; }
}
`;
