"use client";

import { useEffect, useState } from "react";
import { useOptionalDashboardSession } from "../DashboardSessionProvider";
import { analytics } from "@/lib/analytics";
import { BAR_FLAKES, ICE_CRACKS, ICE_PUFFS, ICE_SHARDS } from "@/lib/yearEndFrostData";
import { YEAR_END_SALE_ENDS_AT, YEAR_END_SALE_STARTS_AT, YEAR_END_SALE_URL } from "@/lib/yearEndOffer";

/**
 * Year-End Sale top bar for every dashboard page. Two layouts from the design
 * (TopBarDashboard / TopBarMobile): a 48px blue bar on wide screens, an 88px dark
 * two-row bar on phones (<= 640px). Before the sale starts it shows a live countdown
 * ("Starts in 02d 05h 20m 39s" → "View offer"); once live it switches to
 * "Year-End Sale is live" → "Upgrade and save". The CTA goes to the active site's upgrade
 * page (or /dashboard outside the dashboard: login, signup, checkout…). It has no close button
 * and shows everywhere in the web app until the sale ends.
 * Frozen-burst look (TopBarDashboardFrost): the bar starts frozen under an ice sheet that cracks and
 * shatters to reveal the message. This plays once per full page load; after that the blue bar and its
 * text stay put (no refreeze, no replay on client-side navigation). Presentation only — no coupon is applied here.
 */

/** The whole reveal (shards, puffs, last word) is over well within this. */
const FROST_INTRO_MS = 5000;
/** Module-level, so it survives remounts during client-side navigation and resets on a reload. */
let frostIntroPlayed = false;

const FLAKES = Array.from({ length: 16 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453;
    return x - Math.floor(x);
  };
  const big = i % 3 === 0;
  return {
    left: r(1) * 100,
    size: big ? 5 + r(2) * 4 : 2 + r(3) * 3,
    opacity: 0.4 + r(4) * 0.5,
    dur: 7 + r(5) * 8,
    delay: -r(6) * 12,
    drift: (r(7) - 0.5) * 24,
  };
});

/** Word-by-word reveal (design's .twl): each word fades/unblurs in once. */
function Words({ text, start = 0 }: { text: string; start?: number }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <span key={i}>
          {i > 0 && " "}
          <span className="cbyb-twl" style={{ "--i": start + i } as React.CSSProperties}>{w}</span>
        </span>
      ))}
    </>
  );
}

const YEAR_END_OFFER_URL = YEAR_END_SALE_URL;

const pad = (n: number) => String(n).padStart(2, "0");

function Snowflake({ className }: { className?: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="2" y1="12" x2="22" y2="12" />
      <line x1="12" y1="2" x2="12" y2="22" />
      <path d="m20 16-4-4 4-4" />
      <path d="m4 8 4 4-4 4" />
      <path d="m16 4-4 4-4-4" />
      <path d="m8 20 4-4 4 4" />
    </svg>
  );
}

function Arrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Countdown({ left }: { left: number }) {
  const t = Math.floor(left / 1000);
  const parts: [string, string][] = [
    [pad(Math.floor(t / 86400)), "d"],
    [pad(Math.floor((t % 86400) / 3600)), "h"],
    [pad(Math.floor((t % 3600) / 60)), "m"],
    [pad(t % 60), "s"],
  ];
  return (
    <div className="cbyb-timer" role="timer" aria-label="Time until the sale starts">
      {parts.map(([v, u]) => (
        <div key={u} className="cbyb-cell">
          <span className="cbyb-num">{v}</span>
          <span className="cbyb-unit">{u}</span>
        </div>
      ))}
    </div>
  );
}

export default function DashboardYearEndBar({ plain = false }: { plain?: boolean } = {}) {
  // null outside DashboardSessionProvider (login, signup, checkout…).
  const session = useOptionalDashboardSession();
  const activeSiteId = session?.activeSiteId ?? null;
  const effectivePlanId = session?.effectivePlanId ?? null;
  const [ready, setReady] = useState(false);
  const [now, setNow] = useState(0);
  const [still, setStill] = useState(() => frostIntroPlayed);

  useEffect(() => {
    setNow(Date.now());
    setReady(true);
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!ready || plain || still) return;
    frostIntroPlayed = true;
    const id = setTimeout(() => setStill(true), FROST_INTRO_MS);
    return () => clearTimeout(id);
  }, [ready, plain, still]);

  if (!ready || now >= YEAR_END_SALE_ENDS_AT) return null;


  const left = Math.max(0, YEAR_END_SALE_STARTS_AT - now);
  const upcoming = left > 0;
  const upgradeHref = activeSiteId ? `/dashboard/${activeSiteId}/upgrade` : "/dashboard";
  // Before the sale starts, "View offer" opens the marketing sale page in a new tab.
  void upgradeHref;
  // Both the pre-sale and live banner open the year-end-sale page (with campaign tracking) in a new tab.
  const href = YEAR_END_OFFER_URL;

  const go = (e: React.MouseEvent) => {
    e.preventDefault();
    analytics.upgradeCtaClicked(session ? "year_end_dashboard_bar" : "year_end_site_bar", activeSiteId || undefined, effectivePlanId || "free");
    window.open(YEAR_END_OFFER_URL, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <style>{`
        .cbyb{position:relative;overflow:hidden;color:#fff;font-family:var(--font-dm-sans),"DM Sans",system-ui,sans-serif;background:linear-gradient(90deg,#0656C7 0%,#0777E6 55%,#2A8FF0 100%);min-height:48px}
        .cbyb-snow{position:absolute;inset:0;overflow:hidden;pointer-events:none}
        .cbyb-flake{position:absolute;top:0;border-radius:50%;background:radial-gradient(circle,#fff 0,rgba(255,255,255,.8) 40%,rgba(255,255,255,0) 72%);animation:cbyb-fall var(--t) linear var(--dl) infinite}
        @keyframes cbyb-fall{0%{transform:translate3d(0,-10px,0)}100%{transform:translate3d(var(--w),100px,0)}}
        .cbyb-in{position:relative;min-height:48px;padding:0 24px;display:flex;align-items:center;justify-content:center;gap:16px;flex-wrap:wrap}
        .cbyb-txt{font-size:20px;white-space:nowrap}
        .cbyb-txt strong{font-weight:700}
        .cbyb-short{display:none}
        .cbyb-timer{display:flex;align-items:center;gap:5px}
        .cbyb-cell{display:flex;align-items:baseline;gap:2px;min-width:40px;justify-content:center;padding:2px 6px;border-radius:6px;background:rgba(2,20,60,.28)}
        .cbyb-num{font-family:var(--font-funnel-display),"Funnel Display",var(--font-dm-sans),sans-serif;font-size:18px;font-weight:700;font-variant-numeric:tabular-nums}
        .cbyb-unit{font-size:13px;font-weight:500;opacity:.75}
        .cbyb-cta{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:0 18px;border-radius:999px;background:#fff;color:#0656C7;font-size:16px;font-weight:700;text-decoration:none;white-space:nowrap;cursor:pointer}
        .cbyb-cta:hover{background:#EAF3FF;color:#0656C7}
        .cbyb-cta:focus-visible,.cbyb-link:focus-visible{outline:2px solid #fff;outline-offset:2px}
        .cbyb-mob{display:none}
        .cbyb-drift{position:absolute;bottom:-6px;pointer-events:none;filter:drop-shadow(0 -1px 3px rgba(255,255,255,.25)) drop-shadow(0 3px 6px rgba(2,20,60,.25))}
        .cbyb-rflk{position:absolute;top:0;width:var(--s);height:var(--s);background:center/contain no-repeat;opacity:var(--o);filter:blur(var(--b)) drop-shadow(0 0 2px rgba(255,255,255,.35));animation:cbyb-rflk var(--t) linear var(--dl) infinite;will-change:transform}
        @keyframes cbyb-rflk{0%{transform:translate3d(0,calc(var(--s) * -1.2),0) rotate(0deg)}50%{transform:translate3d(var(--w),calc((48px + var(--s)) * .5),0) rotate(calc(var(--rot) * .5))}100%{transform:translate3d(0,calc(48px + var(--s)),0) rotate(var(--rot))}}
        .cbyb-twl{display:inline-block;opacity:0;filter:blur(6px);transform:translateY(8px);animation:cbyb-twl 10s cubic-bezier(.22,.61,.36,1) calc(var(--i) * 70ms) both}
        @keyframes cbyb-twl{0%,26%{opacity:0;filter:blur(6px);transform:translateY(8px)}32%,100%{opacity:1;filter:blur(0);transform:none}}
        .cbyb-ice{position:absolute;inset:0;z-index:6;pointer-events:none;overflow:visible;animation:cbyb-shake 10s linear both}
        .cbyb-shard{position:absolute;inset:0;display:block;background:linear-gradient(180deg,rgba(255,255,255,.16),rgba(255,255,255,0) 55%),url(/asset/yearend/ice.jpg) 0 0/100% 100% no-repeat;box-shadow:inset 0 0 0 1px rgba(220,240,255,.55);animation:cbyb-shard 10s cubic-bezier(.2,.7,.3,1) var(--d) both}
        @keyframes cbyb-shard{0%,22%{opacity:1;transform:none;filter:none}34%,100%{opacity:0;transform:translate(var(--tx),var(--ty)) rotate(var(--rot)) scale(.6);filter:blur(1px)}}
        .cbyb-sheen{position:absolute;inset:0;z-index:2;background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.65) 45%,transparent 60%);background-size:300% 100%;mix-blend-mode:screen;animation:cbyb-sheen 10s linear both}
        @keyframes cbyb-sheen{0%{background-position:120% 0;opacity:1}18%{background-position:-20% 0;opacity:1}20%,100%{opacity:0}}
        .cbyb-cracks{position:absolute;left:50%;top:0;margin-left:-640px;z-index:3;overflow:visible}
        .cbyb-cracks path{stroke:#F4FBFF;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 0 2px rgba(120,190,255,.9));stroke-dasharray:var(--L);stroke-dashoffset:var(--L);animation:cbyb-crack 10s ease-out var(--d) both}
        @keyframes cbyb-crack{0%,11%{stroke-dashoffset:var(--L);opacity:1}21%{stroke-dashoffset:0;opacity:1}24%,100%{stroke-dashoffset:0;opacity:0}}
        .cbyb-puffs{position:absolute;left:50%;top:24px;z-index:4}
        .cbyb-puff{position:absolute;width:var(--ps);height:var(--ps);margin:calc(var(--ps) * -.5);border-radius:50%;background:radial-gradient(circle,#fff 0,rgba(255,255,255,.8) 40%,transparent 72%);opacity:0;animation:cbyb-puff 10s cubic-bezier(.1,.7,.3,1) var(--d) both}
        @keyframes cbyb-puff{0%,21.5%{opacity:0;transform:translate(0,0) scale(.4)}23%{opacity:1}36%{opacity:0;transform:translate(var(--px),var(--py)) scale(1)}100%{opacity:0;transform:translate(var(--px),var(--py))}}
        @keyframes cbyb-shake{0%,10.5%{translate:0 0;rotate:0deg}13%{translate:.6px .25px;rotate:.07deg}15%{translate:-1px .4px;rotate:-.1deg}17%{translate:1.2px .7px;rotate:.15deg}19%{translate:2px .5px;rotate:-.17deg}21%{translate:1.7px -.8px;rotate:.22deg}22.5%{translate:-2.3px 1px;rotate:.22deg}24%{translate:-.5px .2px;rotate:.05deg}25%,100%{translate:0 0;rotate:0deg}}
        @media (max-width:640px){.cbyb-ice,.cbyb-drift,.cbyb-rflk{display:none}}
        .cbyb-plain .cbyb-ice,.cbyb-plain .cbyb-drift,.cbyb-plain .cbyb-rflk{display:none}
        .cbyb-plain .cbyb-twl,.cbyb-still .cbyb-twl{animation:none;opacity:1;filter:none;transform:none}
        .cbyb-wide .cbyb-cta{animation:cbyb-pulse 2.4s ease-out 1.2s infinite}
        @keyframes cbyb-pulse{0%{box-shadow:0 0 0 0 rgba(255,255,255,.55)}70%{box-shadow:0 0 0 8px rgba(255,255,255,0)}100%{box-shadow:0 0 0 0 rgba(255,255,255,0)}}
        @media (max-width:900px){.cbyb-drift{display:none}}
        @media (max-width:640px){
          .cbyb{background:linear-gradient(120deg,#0A081B 0%,#0E1C52 100%);border-bottom:1px solid rgba(105,180,255,.25);min-height:88px}
          .cbyb-in{display:none}
          .cbyb-mob{position:relative;display:flex;flex-direction:column;justify-content:center;gap:8px;min-height:88px;padding:10px 16px}
          .cbyb-link{display:flex;align-items:center;gap:6px;font-size:14px;color:#DCE4FF;text-decoration:none;cursor:pointer}
          .cbyb-link strong{color:#fff;font-weight:700}
          .cbyb-link svg:first-child{color:#69B4FF}
          .cbyb-starts{display:flex;align-items:center;gap:8px}
          .cbyb-starts>span{font-size:12px;font-weight:600;letter-spacing:1px;color:#9DB4FF}
          .cbyb-mob .cbyb-cell{background:rgba(255,255,255,.1)}
          .cbyb-mob .cbyb-num{font-size:14px}
          .cbyb-mob .cbyb-unit{font-size:10px}
          .cbyb-mob .cbyb-cta{align-self:flex-start;min-height:32px;padding:0 14px;background:#0777E6;color:#fff;font-size:13px}
          .cbyb-mob .cbyb-cta:hover{background:#0A84FF;color:#fff}
        }
        @media (prefers-reduced-motion:reduce){.cbyb-flake,.cbyb-rflk{animation:none;transform:translate3d(0,24px,0)}.cbyb-ice{display:none}.cbyb-twl{animation:none;opacity:1;filter:none;transform:none}.cbyb-wide .cbyb-cta{animation:none}}
      `}</style>
      <div className={plain ? "cbyb cbyb-plain" : still ? "cbyb cbyb-still" : "cbyb"} role="region" aria-label="Year-End Sale">
        <div className="cbyb-snow" aria-hidden="true">
          {FLAKES.map((f, i) => (
            <span
              key={i}
              className="cbyb-flake"
              style={
                {
                  left: `${f.left}%`,
                  width: f.size,
                  height: f.size,
                  opacity: f.opacity,
                  "--t": `${f.dur}s`,
                  "--dl": `${f.delay}s`,
                  "--w": `${f.drift}px`,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        <div className="cbyb-snow" aria-hidden="true">
          {BAR_FLAKES.map((f, i) => (
            <span
              key={i}
              className="cbyb-rflk"
              style={
                {
                  left: f.left,
                  backgroundImage: `url(/asset/yearend/flake${f.img}.png)`,
                  "--s": f.s,
                  "--o": f.o,
                  "--b": f.b,
                  "--t": f.t,
                  "--dl": f.dl,
                  "--w": f.w,
                  "--rot": f.rot,
                } as React.CSSProperties
              }
            />
          ))}
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="cbyb-drift" src="/asset/yearend/drift-l.png" alt="" style={{ left: -6, height: 34 }} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="cbyb-drift" src="/asset/yearend/drift-r.png" alt="" style={{ right: 52, height: 32 }} />

        {/* Wide layout */}
        <div className="cbyb-in cbyb-wide">
          <Snowflake />
          {upcoming ? (
            <>
              <div className="cbyb-txt">
                <strong><Words text="Year-End Sale:" /></strong> <Words text="up to 25% off your plan. Starts in" start={2} />
              </div>
              <Countdown left={left} />
              <a className="cbyb-cta" href={href} onClick={go}>
                View offer <Arrow />
              </a>
            </>
          ) : (
            <>
              <div className="cbyb-txt">
                <strong><Words text="Year-End Sale is live:" /></strong> <Words text="15% off monthly, 25% off yearly plans" start={4} />
              </div>
              <a className="cbyb-cta" href={href} onClick={go}>
                Upgrade and save <Arrow />
              </a>
            </>
          )}
        </div>

        {/* Phone layout */}
        <div className="cbyb-mob">
          {upcoming ? (
            <>
              <a className="cbyb-link" href={href} onClick={go}>
                <Snowflake />
                <span>
                  <strong>Year-End Sale:</strong> up to 25% off
                </span>
                <Arrow />
              </a>
              <div className="cbyb-starts">
                <span>STARTS IN</span>
                <Countdown left={left} />
              </div>
            </>
          ) : (
            <>
              <div className="cbyb-link" style={{ cursor: "default" }}>
                <Snowflake />
                <span>
                  <strong>Year-End Sale is live</strong>
                </span>
              </div>
              <a className="cbyb-cta" href={href} onClick={go}>
                Claim up to 25% off <Arrow />
              </a>
            </>
          )}
        </div>

        {!still && (
          <div className="cbyb-ice" aria-hidden="true">
            <div className="cbyb-sheen" />
            {ICE_SHARDS.map((sh, i) => (
              <i
                key={i}
                className="cbyb-shard"
                style={{ clipPath: `polygon(${sh.c})`, transformOrigin: sh.o, "--tx": sh.tx, "--ty": sh.ty, "--rot": sh.r, "--d": sh.d } as React.CSSProperties}
              />
            ))}
            <svg className="cbyb-cracks" width="1280" height="48" viewBox="0 0 1280 48" fill="none">
              {ICE_CRACKS.map((c, i) => (
                <path key={i} d={c.d} style={{ "--L": c.L, "--d": c.dl } as React.CSSProperties} />
              ))}
            </svg>
            <div className="cbyb-puffs">
              {ICE_PUFFS.map((pf, i) => (
                <b key={i} className="cbyb-puff" style={{ "--px": pf.px, "--py": pf.py, "--ps": pf.ps, "--d": pf.d } as React.CSSProperties} />
              ))}
            </div>
          </div>
        )}

      </div>
    </>
  );
}
