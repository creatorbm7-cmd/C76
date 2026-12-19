import { useNavigate, Link } from "react-router-dom";
import { ArrowLeft, ScrollText, Info } from "lucide-react";
import Footer from "@/components/Footer";
import { LGL_CSS } from "./PrivacyPolicy";

/**
 * Terms (/terms) — premium gilt gold + emerald reskin.
 *
 * Presentation only. C7 Winners is a social, free-to-play build with no
 * real-money surface, so the copy describes a social-casino service and keeps
 * the required 18+ / no-real-money disclosures. Shares the gold-framed "cabinet"
 * styling with PrivacyPolicy. No money / wallet / ledger logic is touched.
 */
const UPDATED = "December 2025";

const SECTIONS: { h: string; p: string }[] = [
  {
    h: "Acceptance of Terms",
    p: "By accessing or using C7 Winners, you agree to be bound by these Terms of Service. If you do not agree, please do not use the service.",
  },
  {
    h: "Social, Free-to-Play Service",
    p: "C7 Winners is a social, casino-style entertainment experience. It is free-to-play and offers no real-money gambling. In-app coins and items are virtual, have no monetary value, and cannot be cashed out, withdrawn, or exchanged for real money or prizes.",
  },
  {
    h: "Eligibility",
    p: "You must be at least 18 years old (or the age of majority in your jurisdiction, whichever is higher) to use C7 Winners. You are responsible for ensuring that using a social-casino app is permitted where you live.",
  },
  {
    h: "Your Account",
    p: "Provide accurate information, keep your login details secure, and do not share your account. You are responsible for all activity under your account. We may suspend accounts that breach these terms or are used fraudulently.",
  },
  {
    h: "Virtual Coins & Items",
    p: "Virtual coins and items are a licence to access features for entertainment only. They carry no real-world value, cannot be transferred or sold, and we may adjust, expire, or reset balances as part of operating the service.",
  },
  {
    h: "Fair Play & Conduct",
    p: "Games are provably fair (verifiable with a server seed, client seed and nonce). You agree not to cheat, exploit bugs, use automation, or interfere with the service or other players.",
  },
  {
    h: "Responsible Play",
    p: "Even in free-play, play for fun and in moderation. Account tools such as play limits and self-exclusion are available on the Responsible Gaming page if you ever want to take a break.",
  },
  {
    h: "Intellectual Property",
    p: "All content, branding, graphics and software are owned by C7 Winners or its licensors and are provided for your personal, non-commercial use only.",
  },
  {
    h: "No Warranty",
    p: "C7 Winners is provided \"as is\" and \"as available\" without warranties of any kind. We do not guarantee that the service will be uninterrupted, error-free, or always available.",
  },
  {
    h: "Limitation of Liability",
    p: "To the fullest extent permitted by law, C7 Winners and its creators shall not be liable for any indirect, incidental, or consequential damages arising from your use of the service.",
  },
  {
    h: "Changes & Compliance",
    p: "We may update these terms from time to time; continued use after an update constitutes acceptance. You remain responsible for complying with all applicable laws and regulations in your jurisdiction.",
  },
];

const Terms = () => {
  const nav = useNavigate();
  return (
    <div className="c7p-page lgl-root">
      <style>{LGL_CSS}</style>

      <header className="lgl-head">
        <button className="lgl-back" onClick={() => (window.history.length > 1 ? nav(-1) : nav("/"))} aria-label="Back">
          <ArrowLeft size={18} />
        </button>
        <span className="lgl-head-title c7p-gold-text">Terms of Service</span>
        <ScrollText size={18} className="lgl-head-ic" />
      </header>

      <main className="lgl-main">
        <div className="lgl-eyebrow c7p-gold-text">C7 WINNERS · TERMS</div>
        <h1 className="lgl-h1">Terms of Service</h1>
        <div className="lgl-updated">Last updated · {UPDATED}</div>

        <p className="lgl-intro">
          The rules for using C7 Winners — a social, free-to-play casino-style experience built for
          entertainment, with no real-money gambling.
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
          Questions about these terms? Reach us at{" "}
          <a href="mailto:support@c7winners.com">support@c7winners.com</a> or on Telegram{" "}
          <a href="https://t.me/Creator744" target="_blank" rel="noreferrer">@Creator744</a>.
        </div>

        <div className="lgl-xlink"><Link to="/privacy">See also: Privacy Policy ›</Link></div>

        <div className="lgl-foot-note">18+ · Social free-play · Play responsibly · Provably fair</div>
      </main>

      <Footer />
    </div>
  );
};

export default Terms;
