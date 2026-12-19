import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Shield, Lock, Loader2, Check, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

export default function AdminResetPassword() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    // Supabase recovery link sets a session via the hash; just wait for auth state
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
      else {
        // Listen briefly for the recovery event to populate
        const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
          if (session) setReady(true);
        });
        setTimeout(() => sub.subscription.unsubscribe(), 5000);
      }
    });
  }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError("Password must be at least 8 characters");
    if (password !== confirm) return setError("Passwords do not match");
    setLoading(true);
    try {
      const { error: uErr } = await supabase.auth.updateUser({ password });
      if (uErr) throw uErr;
      setDone(true);
      setTimeout(() => navigate("/admin/login", { replace: true }), 1500);
    } catch (err: any) {
      setError(err?.message || "Failed to update password");
    } finally {
      setLoading(false);
    }
  };

  // Presentation-only validation hints (does not gate the submit — the handler does)
  const tooShort = password.length > 0 && password.length < 8;
  const mismatch = confirm.length > 0 && password !== confirm;
  const matched = confirm.length > 0 && password.length >= 8 && password === confirm;

  return (
    <div className="arp-root min-h-screen flex items-center justify-center px-4 py-10">
      <style>{ARP_CSS}</style>
      <div aria-hidden="true" className="arp-glow" />

      <div className="relative w-full max-w-md arp-rise">
        <div className="flex flex-col items-center mb-8">
          <div className="arp-crest h-16 w-16 rounded-2xl flex items-center justify-center mb-4">
            <Shield className="h-8 w-8 arp-gold-text" />
          </div>
          <h1 className="text-xl font-extrabold text-white tracking-tight">
            Reset <span className="arp-gold-text">Admin</span> Password
          </h1>
          <p className="text-[11px] text-white/45 mt-1 tracking-wide">Choose a new password to continue</p>
        </div>

        <div className="arp-card rounded-2xl p-7">
          {!ready ? (
            <div className="flex flex-col items-center gap-3 py-6" role="status" aria-live="polite">
              <Loader2 className="h-7 w-7 animate-spin arp-gold-text" />
              <p className="text-xs text-white/55">Waiting for reset link session…</p>
              <p className="text-[10px] text-white/35 text-center">Open this page from the email reset link.</p>
            </div>
          ) : done ? (
            <div className="flex flex-col items-center gap-3 py-6" role="status" aria-live="polite">
              <div className="arp-done h-12 w-12 rounded-full flex items-center justify-center">
                <Check className="h-6 w-6 text-black" />
              </div>
              <p className="text-sm font-bold text-white">Password updated</p>
              <p className="text-xs text-white/45">Redirecting to admin sign-in…</p>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-4">
              {([
                { label: "New Password", value: password, set: setPassword, auto: "new-password", hint: tooShort ? "At least 8 characters" : "" },
                { label: "Confirm Password", value: confirm, set: setConfirm, auto: "new-password", hint: mismatch ? "Passwords do not match" : "" },
              ] as const).map((f) => (
                <div key={f.label}>
                  <label className="block text-[11px] font-semibold text-white/60 mb-1.5 tracking-wide uppercase">{f.label}</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/30" />
                    <input
                      type="password"
                      required
                      minLength={8}
                      autoComplete={f.auto}
                      value={f.value}
                      onChange={(e) => f.set(e.target.value)}
                      placeholder="••••••••"
                      disabled={loading}
                      className={`arp-input w-full pl-10 pr-4 py-3 rounded-xl text-sm text-white placeholder:text-white/25 focus:outline-none disabled:opacity-50 ${f.hint ? "arp-input-err" : ""}`}
                    />
                  </div>
                  {f.hint && <p className="text-[10px] mt-1.5 text-red-300/90">{f.hint}</p>}
                </div>
              ))}

              {matched && (
                <p className="arp-alert arp-alert-ok" role="status" aria-live="polite">
                  <Check className="h-3.5 w-3.5 shrink-0" /> Passwords match
                </p>
              )}
              {error && (
                <p className="arp-alert arp-alert-err" role="alert" aria-live="assertive">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0" /> {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading || !password || !confirm}
                aria-busy={loading}
                className="arp-gold-btn w-full py-3 rounded-xl text-sm font-bold flex items-center justify-center gap-2"
              >
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Updating…</> : "Update Password"}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-[10px] text-white/25 mt-6 tracking-wide">
          🔒 Restricted area · All access attempts are logged
        </p>
      </div>
    </div>
  );
}

const ARP_CSS = `
.arp-root { position: relative; overflow: hidden; font-family: Inter, system-ui, sans-serif;
  background:
    radial-gradient(90% 55% at 50% -4%, rgba(240,201,74,0.12), transparent 46%),
    radial-gradient(120% 70% at 50% 0%, rgba(30,120,80,0.5), transparent 60%),
    linear-gradient(178deg, #103b28 0%, #08281a 44%, #030f0a 100%); }
.arp-glow { position: absolute; inset: 0; pointer-events: none; z-index: 0;
  background: radial-gradient(60% 40% at 50% 8%, rgba(240,201,74,0.08), transparent 70%); }
.arp-root > .relative { z-index: 1; }

.arp-rise { animation: arp-rise 420ms cubic-bezier(.21,1.02,.73,1) both; }
@keyframes arp-rise { 0% { opacity: 0; transform: translateY(8px); } 100% { opacity: 1; transform: translateY(0); } }

.arp-crest {
  background: radial-gradient(120% 100% at 50% 8%, rgba(255,246,213,0.22), transparent 50%), rgba(240,201,74,0.08);
  border: 1px solid rgba(240,201,74,0.4);
  box-shadow: inset 0 1px 0 rgba(255,246,213,0.3), 0 0 22px -6px rgba(240,201,74,0.6); }

.arp-gold-text {
  background: linear-gradient(180deg, #f6e6b0 0%, #e8c15a 45%, #c68a2e 100%);
  -webkit-background-clip: text; background-clip: text;
  -webkit-text-fill-color: transparent; color: transparent;
  filter: drop-shadow(0 1px 0 rgba(0,0,0,0.35)); }

.arp-card { position: relative;
  background: linear-gradient(180deg, rgba(18,73,47,0.92), rgba(11,50,32,0.95));
  border: 1.5px solid rgba(245,200,80,0.42);
  box-shadow:
    inset 0 1px 0 rgba(255,246,213,0.1),
    inset 0 0 30px -10px rgba(240,201,74,0.12),
    0 0 28px -10px rgba(240,201,74,0.4),
    0 24px 50px -22px rgba(0,0,0,0.85); }

.arp-input { box-sizing: border-box; background: rgba(0,0,0,0.32);
  border: 1px solid rgba(255,214,120,0.24); transition: border-color .16s, box-shadow .16s; }
.arp-input:focus { border-color: rgba(240,201,74,0.7);
  box-shadow: 0 0 0 3px rgba(46,224,138,0.16), 0 0 16px -3px rgba(240,201,74,0.5); }
.arp-input-err { border-color: rgba(255,90,110,0.6) !important; }

.arp-gold-btn { color: #3a2600; border: none; cursor: pointer; min-height: 48px;
  text-shadow: 0 1px 0 rgba(255,255,255,0.45);
  background:
    radial-gradient(120% 100% at 50% 12%, rgba(255,255,255,0.72), transparent 52%),
    linear-gradient(180deg, #fff3c4 0%, #ffd24d 42%, #e0a514 100%);
  box-shadow: 0 4px 0 #a9760a, inset 0 2px 0 rgba(255,255,255,0.85),
    inset 0 -7px 12px rgba(138,100,16,0.35), 0 10px 20px -6px rgba(255,200,61,0.5);
  transition: transform .08s ease, filter .12s ease; }
.arp-gold-btn:not(:disabled):hover { filter: brightness(1.04); }
.arp-gold-btn:not(:disabled):active { transform: translateY(3px);
  box-shadow: 0 1px 0 #a9760a, inset 0 2px 0 rgba(255,255,255,0.8); }
.arp-gold-btn:disabled { opacity: .55; cursor: not-allowed; }

.arp-alert { display: flex; align-items: center; gap: 7px; padding: 10px 12px; border-radius: 12px;
  font-size: 12px; font-weight: 600; margin: 0; }
.arp-alert-err { color: #ff8fa0; background: rgba(255,77,109,0.1); border: 1px solid rgba(255,77,109,0.32); }
.arp-alert-ok { color: #6bf5a3; background: rgba(46,224,138,0.1); border: 1px solid rgba(46,224,138,0.32); }

.arp-done { background: linear-gradient(180deg,#37e29a,#159861);
  box-shadow: 0 0 20px -4px rgba(46,224,138,0.7); }

@media (prefers-reduced-motion: reduce) { .arp-rise { animation: none !important; } }
`;
