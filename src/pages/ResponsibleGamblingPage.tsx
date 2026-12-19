/**
 * ResponsibleGamblingPage — player self-service safer-gambling controls.
 *
 * The player-dashboard surface (parallel to the admin view). Sets a daily
 * deposit limit and self-exclusion, persisted in responsible_gambling and
 * enforced server-side in request_manual_deposit().
 *
 * Route: /responsible
 */

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShieldAlert, Loader2, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

const LIMIT_TILES = [0, 1000, 5000, 10000, 25000, 50000] as const; // 0 = no limit
const BREAKS = [
  { days: 1,  label: '24 hours' },
  { days: 7,  label: '7 days' },
  { days: 30, label: '30 days' },
  { days: 180, label: '6 months' },
] as const;

interface Row { daily_deposit_limit: number | null; self_excluded_until: string | null; }

export default function ResponsibleGamblingPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [row, setRow] = useState<Row | null>(null);
  const [limit, setLimit] = useState<string>('');
  const [savingLimit, setSavingLimit] = useState(false);
  const [excluding, setExcluding] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const fetchRow = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { navigate('/login?next=/responsible', { replace: true }); return; }
    const { data } = await supabase
      .from('responsible_gambling')
      .select('daily_deposit_limit, self_excluded_until')
      .eq('user_id', user.id)
      .maybeSingle();
    if (data) { setRow(data as Row); setLimit(data.daily_deposit_limit != null ? String(data.daily_deposit_limit) : ''); }
    setLoading(false);
  };

  useEffect(() => { fetchRow(); /* eslint-disable-next-line */ }, []);

  const excludedUntil = row?.self_excluded_until && new Date(row.self_excluded_until) > new Date()
    ? new Date(row.self_excluded_until) : null;

  const saveLimit = async () => {
    setSavingLimit(true); setMsg(null);
    const n = limit.trim() === '' ? null : Math.max(0, parseInt(limit, 10) || 0);
    const { error } = await supabase.rpc('set_responsible_gambling', { p_daily_limit: n, p_exclude_days: 0 });
    setSavingLimit(false);
    if (error) { setMsg({ ok: false, text: error.message }); return; }
    setMsg({ ok: true, text: n == null || n === 0 ? 'Daily deposit limit removed.' : `Daily deposit limit set to ${n.toLocaleString()}.` });
    fetchRow();
  };

  const selfExclude = async (days: number) => {
    if (!confirm(`Self-exclude for ${days >= 30 ? Math.round(days / 30) + ' month(s)' : days + ' day(s)'}? You will NOT be able to deposit or play until it ends. This cannot be shortened.`)) return;
    setExcluding(days); setMsg(null);
    const { error } = await supabase.rpc('set_responsible_gambling', { p_daily_limit: row?.daily_deposit_limit ?? null, p_exclude_days: days });
    setExcluding(null);
    if (error) { setMsg({ ok: false, text: error.message }); return; }
    setMsg({ ok: true, text: 'Self-exclusion activated. Take care of yourself.' });
    fetchRow();
  };

  return (
    <div className="c7p-page rg-page" style={{ minHeight: '100vh', color: '#fff', paddingBottom: 'calc(128px + env(safe-area-inset-bottom, 0px))' }}>
      <Styles />

      <header className="c7p-pg-bar">
        <button className="c7p-pg-back" onClick={() => navigate(-1)} aria-label="Back"><ArrowLeft size={18} /></button>
        <span className="c7p-pg-title c7p-gold-text">Responsible Gaming</span>
      </header>

      <div className="rg-wrap">
        {/* Shield hero — gold-framed emerald cabinet */}
        <section className="rg-hero">
          <span className="rg-hero-ic"><ShieldAlert size={26} /></span>
          <div className="rg-badge"><ShieldAlert size={13} /><span>STAY IN CONTROL</span></div>
          <p className="rg-note">Set a daily deposit limit or take a break. These tools are here to keep play safe — 18+.</p>
        </section>

        {loading ? (
          <div className="rg-loading"><Loader2 size={26} className="rg-spin" /></div>
        ) : excludedUntil ? (
          <section className="rg-excluded">
            <Clock size={22} className="rg-excluded-ic" />
            <div>
              <div className="rg-excluded-t">You're self-excluded</div>
              <div className="rg-excluded-s">
                Deposits and play are blocked until <b>{excludedUntil.toLocaleString()}</b>. This cannot be lifted early — it's there to protect you. If you need support, please reach out to a gambling-help service.
              </div>
            </div>
          </section>
        ) : (
          <>
            {/* Daily deposit limit */}
            <SectionLabel icon="💵">Daily deposit limit</SectionLabel>
            <section className="rg-card">
              <div className="rg-tile-grid">
                {LIMIT_TILES.map((a) => (
                  <button key={a} type="button" className="rg-tile" data-active={limit === String(a) || (a === 0 && limit === '')}
                    onClick={() => setLimit(a === 0 ? '' : String(a))}>
                    {a === 0 ? 'No limit' : a.toLocaleString()}
                  </button>
                ))}
              </div>
              <input className="rg-input" type="number" inputMode="numeric" placeholder="Custom amount (blank = no limit)"
                value={limit} onChange={(e) => setLimit(e.target.value)} min={0} />
              <button className="rg-save" onClick={saveLimit} disabled={savingLimit}>
                {savingLimit ? <Loader2 size={16} className="rg-spin" /> : 'Save limit'}
              </button>
              <p className="rg-hint">Your current limit: <b>{row?.daily_deposit_limit != null && row.daily_deposit_limit > 0 ? row.daily_deposit_limit.toLocaleString() : 'none'}</b>. Deposits above this are blocked for the day.</p>
            </section>

            {/* Self-exclusion */}
            <SectionLabel icon="⏸️">Take a break (self-exclude)</SectionLabel>
            <section className="rg-card">
              <p className="rg-hint rg-hint-top">Block yourself from depositing and playing for a chosen period. <b>This cannot be shortened</b> once set.</p>
              <div className="rg-break-grid">
                {BREAKS.map((b) => (
                  <button key={b.days} type="button" className="rg-break" onClick={() => selfExclude(b.days)} disabled={excluding !== null}>
                    {excluding === b.days ? <Loader2 size={15} className="rg-spin" /> : b.label}
                  </button>
                ))}
              </div>
            </section>
          </>
        )}

        {msg && (
          <div className={`rg-result ${msg.ok ? 'ok' : 'err'}`}>
            {msg.ok ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}<span>{msg.text}</span>
          </div>
        )}

        <p className="rg-foot">
          18+ · If gambling stops being fun, take a break. For confidential support, contact a gambling-help service in your country.
        </p>
        <p className="rg-social">Free-to-play · coins have no monetary value and cannot be withdrawn or exchanged for cash · 18+</p>
      </div>
    </div>
  );
}

function SectionLabel({ icon, children }: { icon: string; children: React.ReactNode }) {
  return (
    <div className="c7p-sec rg-sec">
      <span className="c7p-sec-ic">{icon}</span>
      <span className="c7p-sec-t">{children}</span>
      <span className="c7p-sec-rule" />
    </div>
  );
}

function Styles() {
  return (
    <style>{`
      @keyframes rg-spin { to { transform: rotate(360deg); } }
      @keyframes rg-sweep { 0%,74% { transform: translateX(-150%); } 90%,100% { transform: translateX(150%); } }
      .rg-spin { animation: rg-spin 1s linear infinite; }

      .rg-page { background:
        radial-gradient(90% 38% at 50% -6%, rgba(240,201,74,0.09), transparent 55%),
        radial-gradient(120% 60% at 50% -8%, rgba(33,86,60,0.55), transparent 58%); }
      .rg-wrap { width: 100%; max-width: 560px; margin: 0 auto; padding: 14px 16px 0; }

      /* Shield hero — gold-framed emerald cabinet + sheen sweep */
      .rg-hero { position: relative; overflow: hidden; text-align: center; padding: 22px 18px 18px; border-radius: 22px; margin-bottom: 8px; border: 1px solid transparent;
        background: radial-gradient(130% 120% at 50% 0%, rgba(240,201,74,0.16), transparent 56%), radial-gradient(120% 120% at 50% 8%, rgba(46,224,138,0.14), transparent 60%), linear-gradient(160deg,#123f29,#06180f);
        box-shadow: inset 0 0 0 1.4px rgba(240,201,74,0.46), inset 0 1.6px 0 rgba(255,255,255,0.22), inset 0 0 30px rgba(46,224,138,0.08), 0 0 26px -8px rgba(240,201,74,0.42), 0 24px 48px -22px rgba(0,0,0,0.88); }
      .rg-hero::after { content: ""; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(105deg, transparent 42%, rgba(255,244,207,0.13) 50%, transparent 58%); transform: translateX(-150%); animation: rg-sweep 7s ease-in-out infinite; }
      .rg-hero-ic { position: relative; z-index: 1; width: 58px; height: 58px; margin: 0 auto 10px; border-radius: 17px; display: grid; place-items: center; color: #3a2708;
        background: linear-gradient(180deg,#fff4cf,#f0c94a 55%,#c68a2e); box-shadow: inset 0 1.5px 0 rgba(255,255,255,0.7), inset 0 -3px 7px rgba(120,74,20,0.22), 0 0 20px -3px rgba(240,201,74,0.6), 0 10px 22px -10px rgba(0,0,0,0.7); }
      .rg-badge { position: relative; z-index: 1; display: inline-flex; align-items: center; gap: 6px; padding: 5px 13px; border-radius: 999px; color: #e8c877; font-size: 10px; font-weight: 900; letter-spacing: 0.12em;
        background: rgba(4,16,10,0.55); border: 1px solid rgba(240,201,74,0.24); }
      .rg-note { position: relative; z-index: 1; margin: 10px auto 0; max-width: 340px; font-size: 12px; color: #93c3aa; line-height: 1.5; }

      .rg-loading { padding: 56px; text-align: center; color: #93c3aa; }

      /* Cards — gold-framed emerald cabinet */
      .rg-card { border: 1px solid transparent; border-radius: 20px; padding: 16px; margin-top: 2px;
        background: linear-gradient(165deg, rgba(19,60,40,0.92), rgba(6,20,13,0.96));
        box-shadow: inset 0 0 0 1.3px rgba(240,201,74,0.38), inset 0 1.5px 0 rgba(255,255,255,0.12), inset 0 0 30px rgba(46,224,138,0.06), 0 24px 48px -28px rgba(0,0,0,0.9); }

      .rg-excluded { display: flex; gap: 12px; align-items: flex-start; margin-top: 10px; border: 1px solid transparent; border-radius: 20px; padding: 18px;
        background: radial-gradient(130% 120% at 100% 0%, rgba(255,107,125,0.15), transparent 60%), linear-gradient(165deg, rgba(19,60,40,0.92), rgba(6,20,13,0.96));
        box-shadow: inset 0 0 0 1.3px rgba(255,107,125,0.5), inset 0 1.5px 0 rgba(255,255,255,0.08), 0 0 22px -10px rgba(255,107,125,0.4), 0 24px 48px -28px rgba(0,0,0,0.9); }
      .rg-excluded-ic { color: #ff6b7d; flex-shrink: 0; }
      .rg-excluded-t { font-size: 16px; font-weight: 800; color: #ffd7dd; }
      .rg-excluded-s { font-size: 12.5px; color: #93c3aa; margin-top: 5px; line-height: 1.5; }
      .rg-excluded-s b { color: #f0fff7; font-weight: 800; }

      /* c7p-sec header — tighten the shared top margin */
      .rg-sec { margin: 18px 2px 10px; }

      .rg-tile-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
      .rg-tile { padding: 13px 4px; border-radius: 12px; border: 1px solid rgba(240,201,74,0.24); background: rgba(4,16,10,0.55); color: #eafff4; font-size: 13px; font-weight: 700; cursor: pointer; font-variant-numeric: tabular-nums; }
      .rg-tile[data-active="true"] { border-color: transparent; color: #04180e; background: linear-gradient(180deg,#9ffcc4,#2ee08a 55%,#0e7a4a); box-shadow: inset 0 1.5px 0 rgba(255,255,255,0.5), 0 0 14px -4px rgba(46,224,138,0.6); }
      .rg-input { width: 100%; margin-top: 10px; background: rgba(4,16,10,0.6); border: 1px solid rgba(240,201,74,0.24); border-radius: 11px; padding: 12px 13px; color: #f0fff7; font-size: 16px; font-weight: 600; outline: none; font-family: inherit; transition: border-color .15s, box-shadow .15s; }
      .rg-input:focus { border-color: #2ee08a; box-shadow: 0 0 0 3px rgba(46,224,138,0.18); }
      .rg-input::placeholder { color: #5f8b76; font-weight: 500; }
      .rg-save { width: 100%; margin-top: 12px; display: inline-flex; align-items: center; justify-content: center; gap: 8px; padding: 13px; border-radius: 13px; cursor: pointer;
        background: linear-gradient(180deg,#9ffcc4,#2ee08a 55%,#0e7a4a); border: none; color: #04180e; font-size: 13px; font-weight: 900; text-transform: uppercase; letter-spacing: 0.5px; font-family: inherit;
        box-shadow: inset 0 1.5px 0 rgba(255,255,255,0.5), 0 0 16px -4px rgba(46,224,138,0.6), 0 6px 14px -6px rgba(0,0,0,0.5); }
      .rg-save:active { transform: translateY(1px); }
      .rg-save:disabled { opacity: 0.6; cursor: default; }
      .rg-hint { font-size: 11.5px; color: #93c3aa; margin: 12px 0 0; line-height: 1.5; }
      .rg-hint b { color: #f0fff7; font-weight: 800; }
      .rg-hint-top { margin: 0 0 12px; }

      .rg-break-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
      .rg-break { padding: 14px; border-radius: 12px; border: 1px solid rgba(255,107,125,0.45); background: rgba(255,107,125,0.1); color: #ff97a5; font-size: 13px; font-weight: 800; cursor: pointer; font-family: inherit; display: inline-flex; align-items: center; justify-content: center; }
      .rg-break:active { transform: translateY(1px); }
      .rg-break:disabled { opacity: 0.5; cursor: not-allowed; }

      .rg-result { display: flex; align-items: center; gap: 10px; margin-top: 16px; padding: 13px 14px; border-radius: 13px; border: 1px solid; font-size: 13px; font-weight: 600; }
      .rg-result.ok { border-color: rgba(46,224,138,0.45); color: #2ee08a; background: rgba(46,224,138,0.1); }
      .rg-result.err { border-color: rgba(255,107,125,0.45); color: #ff97a5; background: rgba(255,107,125,0.1); }

      .rg-foot { margin: 24px 0 0; text-align: center; font-size: 11px; color: #93c3aa; line-height: 1.6; }
      .rg-social { margin: 10px 0 0; text-align: center; font-size: 10.5px; color: #8fb3a1; line-height: 1.5; letter-spacing: 0.1px; }

      @media (prefers-reduced-motion: reduce) { .rg-hero::after { animation: none; } .rg-save:active, .rg-break:active { transform: none; } }
    `}</style>
  );
}
