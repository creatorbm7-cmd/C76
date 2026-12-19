import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, ShieldCheck, Info } from "lucide-react";
import Footer from "@/components/Footer";

/**
 * PrivacyPolicy (/privacy) — premium gilt gold + emerald reskin.
 *
 * Presentation only. C7 Winners is a social, free-to-play build (no real-money
 * surface), so the copy describes a social-casino privacy practice and keeps the
 * required 18+ / no-real-money disclosures. The gold-framed "cabinet" styling is
 * shared with Terms via the exported LGL_CSS. No money / wallet / ledger logic.
 */
const UPDATED = "December 2025";

const SECTIONS: { h: string; p: string }[] = [
  {
    h: "Overview",
    p: "C7 Winners is a social, free-to-play casino-style entertainment experience. There is no real-money gambling and no cash prizes. We keep the data we handle to a minimum and never sell your personal information.",
  },
  {
    h: "Information We Collect",
    p: "We collect only what we need to run your account: details you give us (such as an email address, mobile number or display name), optional identity-verification details you choose to submit, and basic gameplay and device information used to operate the app and keep it secure.",
  },
  {
    h: "How We Use Your Information",
    p: "Your information is used to create and secure your account, deliver gameplay and features, provide support, send the alerts you opt in to, and improve the experience. We do not use it to profile you for real-money gambling, because none is offered.",
  },
  {
    h: "Identity Verification (KYC)",
    p: "If you choose to submit identity-verification details, they are stored securely and reviewed only by our compliance team. We never share or sell them, and they are used solely for account-safety and eligibility checks.",
  },
  {
    h: "Sharing & Third Parties",
    p: "We do not sell your personal data. We rely on a small number of trusted service providers (for hosting, analytics and messaging, such as Telegram alerts you enable) who may process data on our behalf under their own privacy terms.",
  },
  {
    h: "Data Security",
    p: "Data is encrypted in transit and protected with access controls and row-level security. No system is ever perfectly secure, so please use a strong, unique password and keep your login details private.",
  },
  {
    h: "Your Choices",
    p: "You can view and update your profile in Settings, turn Telegram alerts on or off at any time, and contact support to request access to, or deletion of, your account data.",
  },
  {
    h: "Age Requirement",
    p: "C7 Winners is intended for an adult audience (18+) and is not directed at children. We do not knowingly collect information from anyone under 18.",
  },
  {
    h: "Updates",
    p: "This policy may be updated from time to time. Material changes will be reflected here, and continued use of the service after an update constitutes acceptance of the revised policy.",
  },
];

const PrivacyPolicy = () => {
  const nav = useNavigate();
  return (
    <div className="c7p-page lgl-root">
      <style>{LGL_CSS}</style>

      <header className="lgl-head">
        <button className="lgl-back" onClick={() => (window.history.length > 1 ? nav(-1) : nav("/"))} aria-label="Back">
          <ArrowLeft size={18} />
        </button>
        <span className="lgl-head-title c7p-gold-text">Privacy Policy</span>
        <ShieldCheck size={18} className="lgl-head-ic" />
      </header>

      <main className="lgl-main">
        <div className="lgl-eyebrow c7p-gold-text">C7 WINNERS · PRIVACY</div>
        <h1 className="lgl-h1">Your Privacy</h1>
        <div className="lgl-updated">Last updated · {UPDATED}</div>

        <p className="lgl-intro">
          How we handle your information on C7 Winners — a social, free-to-play experience built around
          entertainment, not real-money gambling.
        </p>

        <div className="lgl-notice" role="note">
          <span className="lgl-notice-ic"><Info size={16} /></span>
          <span>Free-to-play · coins have no monetary value and cannot be withdrawn or exchanged for cash · 18+</span>
        </div>

        <div className="c7p-panel lgl-panel">
          {SECTIONS.map((s, i) => (
            <section key={s.h} className={`lgl-sec${i === 0 ? " lgl-sec--first" : ""}`}>
              <h2 className="lgl-h2 c7p-gold-text">{s.h}</h2>
              <p className="lgl-p">{s.p}</p>
            </section>
          ))}
        </div>

        <div className="lgl-contact">
          Questions about your privacy? Reach us at{" "}
          <a href="mailto:support@c7winners.com">support@c7winners.com</a> or on Telegram{" "}
          <a href="https://t.me/Creator744" target="_blank" rel="noreferrer">@Creator744</a>.
        </div>

        <div className="lgl-xlink"><Link to="/terms">See also: Terms of Service ›</Link></div>

        <div className="lgl-foot-note">18+ · Social free-play · Play responsibly · Provably fair</div>
      </main>

      <Footer />
    </div>
  );
};

export const LGL_CSS = `
.lgl-root { min-height: 100vh; display: flex; flex-direction: column; color: #fff; font-family: Inter, system-ui, sans-serif;
  background:
    radial-gradient(90% 38% at 50% -6%, rgba(240,201,74,0.10), transparent 55%),
    radial-gradient(120% 60% at 50% -8%, rgba(33,86,60,0.55), transparent 58%); }
.lgl-head { position: sticky; top: 0; z-index: 10; display: flex; align-items: center; gap: 12px; padding: 14px 16px;
  background: linear-gradient(180deg, rgba(6,20,12,0.94), rgba(6,20,12,0.62)); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px);
  border-bottom: 1px solid rgba(255,214,120,0.22); box-shadow: 0 1px 0 rgba(255,214,120,0.1); }
.lgl-head::after { content: ''; position: absolute; left: 0; right: 0; bottom: -1px; height: 1px;
  background: linear-gradient(90deg, transparent, rgba(255,200,61,0.55) 30%, rgba(46,224,138,0.4) 70%, transparent); }
.lgl-back { width: 36px; height: 36px; border-radius: 50%; border: 1px solid rgba(255,214,120,0.28); color: #ffe9a8; cursor: pointer;
  background: rgba(0,0,0,0.3); display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; transition: background .16s, transform .12s; }
.lgl-back:hover { background: rgba(240,201,74,0.14); }
.lgl-back:active { transform: scale(0.92); }
.lgl-head-title { font-size: 17px; font-weight: 900; letter-spacing: 0.4px; flex: 1; }
.lgl-head-ic { color: #ffd24d; flex-shrink: 0; }
.lgl-main { flex: 1; position: relative; z-index: 1; width: 100%; max-width: 760px; margin: 0 auto; padding: 22px 16px 32px; }
.lgl-eyebrow { font-size: 10px; font-weight: 900; letter-spacing: 3px; }
.lgl-h1 { margin: 5px 0 6px; font-size: 30px; font-weight: 900; letter-spacing: -0.5px; color: #fff; line-height: 1.05; }
.lgl-updated { font-size: 11px; font-weight: 700; letter-spacing: 0.3px; color: rgba(255,214,120,0.75); margin-bottom: 14px; }
.lgl-intro { font-size: 14px; line-height: 1.6; color: rgba(255,255,255,0.8); margin: 0 0 16px; max-width: 62ch; }

/* Social free-play callout — gold-framed emerald bar */
.lgl-notice { display: flex; align-items: center; gap: 11px; margin: 0 0 20px; padding: 13px 15px; border-radius: 15px; border: 1px solid transparent;
  background: radial-gradient(130% 120% at 0% 0%, rgba(240,201,74,0.14), transparent 60%), linear-gradient(160deg, rgba(19,60,40,0.9), rgba(6,20,13,0.94));
  box-shadow: inset 0 0 0 1.2px rgba(240,201,74,0.34), inset 0 1.4px 0 rgba(255,255,255,0.12), 0 14px 34px -22px rgba(0,0,0,0.85);
  font-size: 12px; font-weight: 600; line-height: 1.45; color: #cfecdd; }
.lgl-notice-ic { flex: 0 0 auto; width: 32px; height: 32px; border-radius: 10px; display: grid; place-items: center; color: #3a2708;
  background: linear-gradient(180deg,#fff4cf,#f0c94a 55%,#c68a2e); box-shadow: inset 0 1px 0 rgba(255,255,255,0.7); }

/* Legal panel — gold-framed emerald cabinet */
.lgl-panel { padding: 22px 20px 8px; border-radius: 22px; border: 1px solid transparent;
  background: linear-gradient(165deg, rgba(19,60,40,0.92), rgba(6,20,13,0.96));
  box-shadow: inset 0 0 0 1.3px rgba(240,201,74,0.36), inset 0 1.5px 0 rgba(255,255,255,0.12), inset 0 0 36px rgba(46,224,138,0.06), 0 26px 52px -30px rgba(0,0,0,0.9); }
.lgl-sec { padding: 0 0 16px; border-top: 1px solid rgba(255,214,120,0.12); margin-top: 16px; }
.lgl-sec--first { border-top: none; margin-top: 0; }
.lgl-h2 { font-size: 15px; font-weight: 900; letter-spacing: 0.3px; margin: 0 0 7px; }
.lgl-p { font-size: 13.5px; line-height: 1.64; color: rgba(255,255,255,0.74); margin: 0; }

.lgl-contact { margin-top: 20px; text-align: center; font-size: 12.5px; line-height: 1.6; color: rgba(255,255,255,0.6); }
.lgl-contact a { color: #ffe9a8; font-weight: 700; text-decoration: none; }
.lgl-contact a:hover { text-decoration: underline; }
.lgl-xlink { text-align: center; margin-top: 16px; }
.lgl-xlink a { font-size: 12.5px; font-weight: 800; color: #ffe9a8; text-decoration: none; letter-spacing: 0.3px; }
.lgl-xlink a:hover { text-decoration: underline; }
.lgl-foot-note { text-align: center; font-size: 10.5px; color: rgba(255,255,255,0.4); margin-top: 18px; font-weight: 600; letter-spacing: 0.3px; }
@media (prefers-reduced-motion: reduce) { .lgl-back:active { transform: none; } }
`;

export default PrivacyPolicy;
