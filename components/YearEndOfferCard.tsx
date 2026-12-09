"use client";

import type { CSSProperties } from "react";
import { isYearEndPricingActive, YEAR_END_PERCENT_OFF } from "@/lib/yearEndOffer";

/**
 * Year-End Sale card for the top of the checkout order summary (checkout, checkout-plan,
 * checkoutplan). Design: Claude Design canvas "CheckoutEOY" — brand-blue card, falling snow,
 * snow flakes from /asset/yearend/* (no ice sheet).
 *
 * PRESENTATION ONLY: the shown price is a preview — the discount is applied by the personal
 * EOY-… code the customer enters in the coupon box. Render it only while no coupon is applied;
 * once a code is applied the page's own OfferCard ("Coupon applied") takes over.
 */

const CARD_H = 125;

const FLAKES = [
  { left: "7.6%", img: 1, s: "19px", o: "0.78", b: "0px", t: "8.7s", dl: "-0.1s", w: "2px", rot: "167deg" },
  { left: "25.3%", img: 2, s: "12px", o: "0.64", b: "0.4px", t: "10.5s", dl: "-8.4s", w: "0px", rot: "110deg" },
  { left: "39%", img: 3, s: "12px", o: "0.53", b: "0.8px", t: "13s", dl: "-0.8s", w: "8px", rot: "191deg" },
  { left: "55.9%", img: 1, s: "21px", o: "0.81", b: "0px", t: "8.2s", dl: "-8.7s", w: "-1px", rot: "-188deg" },
  { left: "73.3%", img: 2, s: "13px", o: "0.56", b: "0.8px", t: "9.8s", dl: "-10.6s", w: "14px", rot: "97deg" },
  { left: "93.7%", img: 3, s: "14px", o: "0.53", b: "0.5px", t: "11.9s", dl: "-10.2s", w: "5px", rot: "-105deg" },
] as const;

const DOTS = [
  { left: "8.6%", s: "5px", o: "0.9", t: "5.5s", dl: "-4.4s", w: "6px" },
  { left: "15.5%", s: "3.4px", o: "0.9", t: "6.5s", dl: "-0.5s", w: "6px" },
  { left: "25.5%", s: "6.7px", o: "1", t: "5.7s", dl: "-3.5s", w: "-9px" },
  { left: "38.9%", s: "6.6px", o: "0.9", t: "6.5s", dl: "-5.3s", w: "-8px" },
  { left: "56.9%", s: "4.6px", o: "0.9", t: "6.4s", dl: "-0.2s", w: "7px" },
  { left: "65.1%", s: "6.6px", o: "1", t: "7.3s", dl: "-5.6s", w: "2px" },
  { left: "81%", s: "6.2px", o: "0.86", t: "5.4s", dl: "-4.8s", w: "-2px" },
  { left: "92.3%", s: "6.7px", o: "0.93", t: "6.4s", dl: "-0.6s", w: "4px" },
] as const;

const CSS = `
.cbyo{position:relative;overflow:hidden;margin:0 0 16px;padding:12px 14px;border-radius:10px;color:#fff;background:linear-gradient(90deg,#0656C7 0%,#0777E6 55%,#2A8FF0 100%);font-family:var(--font-dm-sans),"DM Sans",system-ui,sans-serif;opacity:0;transform:translateY(-8px);animation:cbyo-in .5s .3s cubic-bezier(.4,0,.2,1) forwards}
.cbyo::after{content:"";position:absolute;top:0;bottom:0;width:40%;left:-50%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.7),transparent);animation:cbyo-sweep 3.8s 1s cubic-bezier(.4,0,.2,1) infinite}
@keyframes cbyo-in{to{opacity:1;transform:none}}
@keyframes cbyo-sweep{0%{left:-50%}45%,100%{left:120%}}
.cbyo-top{position:relative;z-index:1;display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:11px;line-height:1;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.cbyo-pct{background:#fff;color:#0656C7;padding:7px 12px;border-radius:8px;letter-spacing:.02em;font-family:var(--font-funnel-display),"Funnel Display",var(--font-dm-sans),sans-serif;font-size:20px;font-weight:800;line-height:1}
.cbyo-h{position:relative;z-index:1;margin:8px 0 4px;font-family:var(--font-funnel-display),"Funnel Display",var(--font-dm-sans),sans-serif;font-size:18px;font-weight:700;line-height:1.2}
.cbyo-h s{margin-left:6px;font-family:var(--font-dm-sans),"DM Sans",sans-serif;font-size:15px;font-weight:500;color:rgba(255,255,255,.7)}
.cbyo-p{position:relative;z-index:1;margin:0;font-size:12.5px;line-height:1.35;color:#E6F0FF}
.cbyo-snow{position:absolute;inset:0;overflow:hidden;pointer-events:none}
.cbyo-rflk{position:absolute;top:0;width:var(--s);height:var(--s);background:center/contain no-repeat;opacity:var(--o);filter:blur(var(--b)) drop-shadow(0 0 2px rgba(255,255,255,.35));animation:cbyo-rflk var(--t) linear var(--dl) infinite;will-change:transform}
@keyframes cbyo-rflk{0%{transform:translate3d(0,calc(var(--s) * -1.2),0) rotate(0deg)}100%{transform:translate3d(var(--w),calc(${CARD_H}px + var(--s)),0) rotate(var(--rot))}}
.cbyo-dot{position:absolute;top:0;width:var(--s);height:var(--s);border-radius:50%;background:radial-gradient(circle,#fff 0,rgba(255,255,255,.85) 38%,rgba(255,255,255,0) 72%);opacity:var(--o);animation:cbyo-dot var(--t) linear var(--dl) infinite}
@keyframes cbyo-dot{0%{transform:translate3d(0,-8px,0)}50%{transform:translate3d(var(--w),${CARD_H / 2}px,0)}100%{transform:translate3d(0,${CARD_H}px,0)}}
@media (prefers-reduced-motion:reduce){.cbyo{animation:none;opacity:1;transform:none}.cbyo::after,.cbyo-rflk,.cbyo-dot{display:none}}
`;

export default function YearEndOfferCard({
  interval,
  planName,
  base,
  unit,
  percentOff,
}: {
  interval: "monthly" | "yearly";
  planName: string;
  /** List price shown struck through (monthly price, or yearly total). */
  base: number;
  /** "/month" or "/year" */
  unit: string;
  /** Percent of the code actually applied (from the worker); falls back to the sale's preview percent. */
  percentOff?: number | null;
}) {
  if (!isYearEndPricingActive()) return null;
  const pct = percentOff ?? YEAR_END_PERCENT_OFF[interval];
  const discounted = base - (base * pct) / 100;
  const fmt = (n: number) => (Number.isInteger(n) ? `$${n}` : `$${n.toFixed(2)}`);

  return (
    <>
      <style>{CSS}</style>
      <div className="cbyo" role="status">
        <div className="cbyo-snow" aria-hidden="true">
          {FLAKES.map((f, i) => (
            <span
              key={`f${i}`}
              className="cbyo-rflk"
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
                } as CSSProperties
              }
            />
          ))}
          {DOTS.map((f, i) => (
            <span
              key={`d${i}`}
              className="cbyo-dot"
              style={{ left: f.left, "--s": f.s, "--o": f.o, "--t": f.t, "--dl": f.dl, "--w": f.w } as CSSProperties}
            />
          ))}
        </div>

        <div className="cbyo-top">
          <span>❄ Year-end offer</span>
          <span className="cbyo-pct">{pct}% OFF</span>
        </div>
        <div className="cbyo-h">
          {fmt(discounted)}
          {unit}
          <s>{fmt(base)}</s>
        </div>
        <p className="cbyo-p">
          Applied to the {planName} plan.
          {interval === "monthly" ? ` Switch to yearly for ${YEAR_END_PERCENT_OFF.yearly}% off.` : ""}
        </p>

      </div>
    </>
  );
}
