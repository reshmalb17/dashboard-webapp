"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useDashboardSession } from "../DashboardSessionProvider";
import { analytics } from "@/lib/analytics";

/**
 * Year-End Sale popup — shown once per login on the dashboard while the sale is live.
 *
 * Built from the Claude Design canvas "ConsentBit EOY Sale — Social Posters", page
 * "App dashboard popup" (AppPopup.dc.html): dimmed overlay, 560px dark card with a
 * snowy header, "YEAR-END SALE" pill, "Lock in 2027 for up to 25% off", a 15% monthly /
 * 25% yearly split, "Claim my offer" → the active site's upgrade page, "Maybe later".
 * After closing, a small "Year-End Sale" pill bottom-right reopens it.
 *
 * Header art is pure CSS (gradient + falling snow) — the design's hero JPG could not be
 * exported from the canvas; drop it in as HERO_IMAGE to replace the gradient.
 *
 * Seen-state lives in sessionStorage under the cb_dashboard_promo_popup_ prefix so the
 * logout handler in DashboardSessionProvider clears it (next login shows it again),
 * capped at 3 auto-opens per rolling 24h per account (localStorage).
 * NOTE: this component only presents the offer — it does not create or apply any coupon.
 */

/** Sale goes live 2026-12-10 00:00 (+04:00) — same instant as the countdown bar in the design. */
export const YEAR_END_STARTS_AT = Date.parse("2026-12-10T00:00:00+04:00");
/** TODO confirm: the design gives no end date. Popup stops showing from this instant. */
export const YEAR_END_ENDS_AT = Date.UTC(2027, 0, 1, 0, 0, 0);

/** Optional hero art (public/asset/...). Leave null to use the CSS gradient. */
const HERO_IMAGE: string | null = "/asset/year-end-popup-hero.png";

const SEEN_PREFIX = "cb_dashboard_promo_popup_eoy_v1:";
const COUNT_PREFIX = "cb_dashboard_promo_popup_eoy_opens_v1:";
const AUTO_OPENS_PER_WINDOW = 3;
const AUTO_OPEN_WINDOW_MS = 24 * 60 * 60 * 1000;
const OPEN_DELAY_MS = 600;

/** Deterministic snow so server/client markup never differs. */
const FLAKES = Array.from({ length: 36 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  const big = i % 3 === 0;
  return {
    left: r(1) * 100,
    size: big ? 4 + r(2) * 5 : 2 + r(3) * 3,
    opacity: 0.35 + r(4) * 0.55,
    dur: 8 + r(5) * 10,
    delay: -r(6) * 14,
    drift: (r(7) - 0.5) * 30,
    blur: big ? 0.6 : 0.2,
  };
});

function takeAutoOpenSlot(email: string, now: number): boolean {
  try {
    const key = `${COUNT_PREFIX}${email}`;
    const raw = localStorage.getItem(key);
    let state: { windowStart: number; count: number } | null = null;
    if (raw) {
      const p = JSON.parse(raw) as { windowStart?: unknown; count?: unknown };
      if (typeof p.windowStart === "number" && typeof p.count === "number") {
        state = { windowStart: p.windowStart, count: p.count };
      }
    }
    if (!state || now - state.windowStart >= AUTO_OPEN_WINDOW_MS || now < state.windowStart) {
      state = { windowStart: now, count: 0 };
    }
    if (state.count >= AUTO_OPENS_PER_WINDOW) return false;
    state.count += 1;
    localStorage.setItem(key, JSON.stringify(state));
    return true;
  } catch {
    return true;
  }
}

/** Post-checkout / post-setup lands with these and PostSetupOverlay owns the screen. */
function inPostSetupFlow(): boolean {
  if (typeof window === "undefined") return false;
  const p = new URLSearchParams(window.location.search);
  return p.get("postSetup") === "1" || p.get("upgraded") === "1";
}

export default function DashboardYearEndPopup() {
  const router = useRouter();
  const { authenticated, user, activeSiteId, effectivePlanId } = useDashboardSession();
  const [eligible, setEligible] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [on, setOn] = useState(false);

  const email = String(user?.email || "").trim().toLowerCase();

  const openPopup = useCallback(() => {
    setMounted(true);
    requestAnimationFrame(() => setOn(true));
  }, []);

  const closePopup = useCallback(() => {
    setOn(false);
    setTimeout(() => setMounted(false), 300);
  }, []);

  useEffect(() => {
    if (!authenticated || !email) return;
    const now = Date.now();
    if (now < YEAR_END_STARTS_AT || now >= YEAR_END_ENDS_AT) return;
    if (inPostSetupFlow()) return;
    setEligible(true);

    try {
      if (sessionStorage.getItem(`${SEEN_PREFIX}${email}`)) return;
      sessionStorage.setItem(`${SEEN_PREFIX}${email}`, String(now));
    } catch {
      // sessionStorage unavailable — show anyway.
    }
    if (!takeAutoOpenSlot(email, now)) return;
    const t = setTimeout(openPopup, OPEN_DELAY_MS);
    return () => clearTimeout(t);
  }, [authenticated, email, openPopup]);

  const claim = useCallback(() => {
    analytics.upgradeCtaClicked("year_end_popup", activeSiteId || undefined, effectivePlanId || "free");
    closePopup();
    router.push(activeSiteId ? `/dashboard/${activeSiteId}/upgrade` : "/dashboard");
  }, [router, activeSiteId, effectivePlanId, closePopup]);

  useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePopup();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [on, closePopup]);

  if (!eligible) return null;

  return (
    <>
      <style>{`
        .cbye-ov{position:fixed;inset:0;z-index:9998;background:rgba(6,8,24,.62);display:grid;place-items:center;padding:16px;opacity:0;pointer-events:none;transition:opacity .3s ease-out}
        .cbye-ov.on{opacity:1;pointer-events:auto}
        .cbye-card{position:relative;width:560px;max-width:100%;max-height:calc(100vh - 32px);overflow-y:auto;border-radius:24px;background:#0A081B;color:#fff;border:1px solid rgba(105,180,255,.25);box-shadow:0 40px 120px rgba(0,0,0,.5);font-family:var(--font-dm-sans),"DM Sans",system-ui,sans-serif;transform:translateY(16px) scale(.96);opacity:0;transition:transform .45s cubic-bezier(.34,1.56,.64,1),opacity .3s}
        .cbye-ov.on .cbye-card{transform:none;opacity:1}
        .cbye-hero{position:relative;margin:0;border-radius:0;aspect-ratio:2/1;max-height:clamp(150px,34vh,280px);flex:none;overflow:hidden;background:radial-gradient(120% 90% at 50% 0%,#2A8FF0 0%,#0777E6 35%,#0656C7 60%,#0A081B 100%)}
        .cbye-hero img.cbye-art{width:100%;height:100%;object-fit:cover;display:block}
        .cbye-hero:after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 0 1px rgba(105,180,255,.18);pointer-events:none}
        .cbye-snow{position:absolute;inset:0;overflow:hidden;pointer-events:none;z-index:1}
        .cbye-flake{position:absolute;top:0;border-radius:50%;background:radial-gradient(circle,#fff 0,rgba(255,255,255,.85) 40%,rgba(255,255,255,0) 72%);animation:cbye-fall var(--t) linear var(--dl) infinite;will-change:transform}
        @keyframes cbye-fall{0%{transform:translate3d(0,-20px,0)}50%{transform:translate3d(var(--w),120px,0)}100%{transform:translate3d(0,260px,0)}}
        .cbye-logo{position:absolute;top:20px;left:24px;height:20px;width:auto;z-index:2}
        .cbye-x{position:absolute;top:10px;right:10px;width:44px;height:44px;display:flex;align-items:center;justify-content:center;border:0;border-radius:999px;background:rgba(10,8,27,.45);color:#fff;cursor:pointer;z-index:2}
        .cbye-x:hover{background:rgba(10,8,27,.7)}
        .cbye-x:focus-visible,.cbye-cta:focus-visible,.cbye-later:focus-visible{outline:2px solid #fff;outline-offset:2px}
        .cbye-body{padding:18px 32px 28px;display:flex;flex-direction:column;gap:clamp(10px,2vh,18px);position:relative;z-index:2}
        .cbye-pill{align-self:flex-start;display:flex;align-items:center;gap:8px;padding:5px 12px;border-radius:999px;background:rgba(7,119,230,.22);border:1px solid rgba(105,180,255,.4);font-size:12px;font-weight:700;letter-spacing:1.6px;color:#CFE5FF}
        .cbye-h{margin:0;font-family:var(--font-funnel-display),"Funnel Display",var(--font-dm-sans),sans-serif;font-size:36px;line-height:1.08;font-weight:700;letter-spacing:-.5px}
        .cbye-h span{color:#69B4FF}
        .cbye-p{margin:0;font-size:16px;line-height:1.55;color:#B9C6F0}
        .cbye-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-radius:16px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.04)}
        .cbye-cell{padding:14px 18px;display:flex;flex-direction:column;gap:4px}
        .cbye-cell+.cbye-cell{border-left:1px solid rgba(255,255,255,.12)}
        .cbye-lbl{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:11px;font-weight:700;letter-spacing:1.6px;color:#9DB4FF}
        .cbye-best{padding:2px 8px;border-radius:999px;background:#0777E6;color:#fff;font-size:10px;letter-spacing:1px}
        .cbye-val{font-family:var(--font-funnel-display),"Funnel Display",var(--font-dm-sans),sans-serif;font-size:26px;font-weight:700}
        .cbye-cta{display:flex;align-items:center;justify-content:center;gap:8px;min-height:52px;width:100%;border:0;border-radius:999px;background:#0777E6;color:#fff;font:700 17px var(--font-funnel-display),"Funnel Display",var(--font-dm-sans),sans-serif;cursor:pointer}
        .cbye-cta:hover{background:#0A84FF}
        .cbye-later{min-height:44px;width:100%;border:0;background:transparent;color:#B9C6F0;font:600 15px var(--font-dm-sans),"DM Sans",sans-serif;cursor:pointer}
        .cbye-later:hover{color:#fff}
        .cbye-fine{margin:0;text-align:center;font-size:12px;color:#8A96BF}
        .cbye-reopen{position:fixed;right:24px;bottom:24px;z-index:9997;min-height:44px;padding:0 18px;background:#0777E6;color:#fff;border:0;border-radius:999px;font:600 14px var(--font-dm-sans),"DM Sans",sans-serif;cursor:pointer;box-shadow:0 8px 24px rgba(7,119,230,.35)}
        .cbye-reopen:hover{background:#0A84FF}
        @media (max-width:520px){.cbye-h{font-size:28px}.cbye-body{padding:16px 20px 24px}}
        @media (prefers-reduced-motion:reduce){.cbye-flake{animation:none;transform:translate3d(0,80px,0)}.cbye-ov,.cbye-card{transition:none}}
      `}</style>

      {mounted && (
        <div
          className={`cbye-ov${on ? " on" : ""}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="cbye-title"
          onClick={closePopup}
        >
          <div className="cbye-card" onClick={(e) => e.stopPropagation()}>
            <div className="cbye-hero">
              {HERO_IMAGE && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  className="cbye-art"
                  src={HERO_IMAGE}
                  alt=""
                  draggable={false}
                  // Missing file → hide the broken image and fall back to the CSS gradient.
                  onError={(e) => {
                    e.currentTarget.style.display = "none";
                  }}
                />
              )}
              <div className="cbye-snow" aria-hidden="true">
                {FLAKES.map((f, i) => (
                  <span
                    key={i}
                    className="cbye-flake"
                    style={
                      {
                        left: `${f.left}%`,
                        width: f.size,
                        height: f.size,
                        opacity: f.opacity,
                        filter: `blur(${f.blur}px)`,
                        "--t": `${f.dur}s`,
                        "--dl": `${f.delay}s`,
                        "--w": `${f.drift}px`,
                      } as React.CSSProperties
                    }
                  />
                ))}
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="cbye-logo" src="/asset/consentbit-logo-white.svg" alt="ConsentBit" />
              <button type="button" className="cbye-x" aria-label="Close" onClick={closePopup}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <div className="cbye-body">
              <div className="cbye-pill">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#69B4FF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="2" y1="12" x2="22" y2="12" />
                  <line x1="12" y1="2" x2="12" y2="22" />
                  <path d="m20 16-4-4 4-4" />
                  <path d="m4 8 4 4-4 4" />
                  <path d="m16 4-4 4-4-4" />
                  <path d="m8 20 4-4 4 4" />
                </svg>
                YEAR-END SALE
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <h2 id="cbye-title" className="cbye-h">
                  Lock in 2027 for <span>up to 25% off</span>
                </h2>
                <p className="cbye-p">
                  Upgrade or switch to yearly billing at a lower price. Claim your personal code and it’s applied at checkout.
                </p>
              </div>
              <div className="cbye-grid">
                <div className="cbye-cell">
                  <span className="cbye-lbl">MONTHLY PLANS</span>
                  <span className="cbye-val">15% off</span>
                </div>
                <div className="cbye-cell">
                  <span className="cbye-lbl">
                    YEARLY PLANS <span className="cbye-best">BEST VALUE</span>
                  </span>
                  <span className="cbye-val">25% off</span>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 10, paddingTop: 4 }}>
                <button type="button" className="cbye-cta" onClick={claim}>
                  Claim my offer
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <button type="button" className="cbye-later" onClick={closePopup}>
                  Maybe later
                </button>
              </div>
              <p className="cbye-fine">Limited-time offer. One code per account.</p>
            </div>
          </div>
        </div>
      )}

      {!mounted && (
        <button type="button" className="cbye-reopen" onClick={openPopup}>
          Year-End Sale
        </button>
      )}
    </>
  );
}
