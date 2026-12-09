"use client";

import { useEffect, useState } from "react";
import { isBlackFridayActive } from "@/lib/blackFridayOffer";
import { isYearEndPricingActive } from "@/lib/yearEndOffer";

/**
 * Master switch for auto-applying the personal Year-End code at checkout. OFF: customers
 * must type their code in the coupon box. Set true to restore automatic application.
 */
export const YEAR_END_AUTO_APPLY = false;

/** Same shape as the checkout pages' AppliedCoupon. */
export interface YearEndCoupon {
  promotionCodeId: string;
  code: string;
  name: string;
  percentOff: number | null;
  amountOff: number | null; // cents
  currency: string;
  duration: "once" | "repeating" | "forever";
  durationInMonths: number | null;
}

/** Label for the automatic offer on the checkout pages ("<label> 15% offer applied"). */
export function autoOfferLabel(): string {
  return isBlackFridayActive() ? "Black Friday" : "Year-End";
}

/**
 * Year-End Sale auto-apply for the checkout pages. Asks the worker for the PERSONAL promotion
 * code of `email` for this billing interval (GET /api/eoy26-offer — the same code the Make flow
 * emails, minted on first ask) and returns it so the page can apply it without a typed code.
 *
 * Returns null while loading, when the sale is not running, when Black Friday is active, or when
 * the worker has no offer for this email — the page then shows the preview card and the
 * manual coupon box still works. The code is bound to `email` server-side and re-checked at payment.
 *
 * `parse` is the page's own envelope decoder (parseApiResponse).
 */
export function useYearEndOffer(opts: {
  email: string;
  interval: "monthly" | "yearly";
  planId: string;
  parse: (res: Response) => Promise<Record<string, unknown>>;
}): YearEndCoupon | null {
  const { email, interval, planId, parse } = opts;
  const enabled = YEAR_END_AUTO_APPLY && isYearEndPricingActive() && !isBlackFridayActive();
  const key = `${email}|${interval}`;
  const [result, setResult] = useState<{ key: string; coupon: YearEndCoupon } | null>(null);

  useEffect(() => {
    if (!enabled || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
    let cancelled = false;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    (async () => {
      try {
        const qs = new URLSearchParams({ email, interval, plan: planId });
        const res = await fetch(`/api/eoy26-offer?${qs.toString()}`, { signal: ctrl.signal });
        const d = (await parse(res)) as Record<string, unknown>;
        if (cancelled || !d?.valid || typeof d.promotionCodeId !== "string") return;
        setResult({
          key,
          coupon: {
            promotionCodeId: d.promotionCodeId,
            code: String(d.code || ""),
            name: String(d.name || "Year-End Sale"),
            percentOff: typeof d.percentOff === "number" ? d.percentOff : null,
            amountOff: typeof d.amountOff === "number" ? d.amountOff : null,
            currency: String(d.currency || "usd"),
            duration: (d.duration as YearEndCoupon["duration"]) || "once",
            durationInMonths: typeof d.durationInMonths === "number" ? d.durationInMonths : null,
          },
        });
      } catch {
        /* offer unavailable — the page falls back to the preview card + manual coupon box */
      }
    })();
    return () => {
      cancelled = true;
      clearTimeout(timer);
      ctrl.abort();
    };
    // `parse` is a stable module-level function on every page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, email, interval, planId, key]);

  return enabled && result && result.key === key ? result.coupon : null;
}
