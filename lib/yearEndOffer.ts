/**
 * Year-End Sale — shared dates for the dashboard top bar and popup.
 * Design: Claude Design canvas "ConsentBit EOY Sale — Social Posters".
 * Presentation only: no coupon is created or applied by these components.
 */

/** Sale goes live 2026-12-10 00:00 PST (US Pacific). */
export const YEAR_END_SALE_STARTS_AT = Date.parse("2026-12-10T00:00:00-08:00");

/** Sale ends 2027-01-10 23:59:59 PST (US Pacific) — the promotion codes must expire at the same instant. */
export const YEAR_END_SALE_ENDS_AT = Date.parse("2027-01-10T23:59:59-08:00");

/** Year-End Sale percent off, shown on the pricing table / upgrade page (15% monthly, 25% yearly). */
export const YEAR_END_PERCENT_OFF = { monthly: 15, yearly: 25 } as const;

/**
 * Whether the pricing pages show the Year-End struck prices + stamps.
 * PRESENTATION ONLY — no Stripe promotion code is attached at checkout yet, so the
 * charged amount is still the list price. Wire promotion codes (see PricingTable.goPaid
 * and the upgrade page's `offer`) before the sale is live, then switch this to
 * `Date.now() >= YEAR_END_SALE_STARTS_AT && Date.now() < YEAR_END_SALE_ENDS_AT`.
 */
export function isYearEndPricingActive(now: number = Date.now()): boolean {
  return now < YEAR_END_SALE_ENDS_AT;
}

/** Year-End Sale landing page opened from the dashboard banner and popup (campaign-tagged). */
export const YEAR_END_SALE_URL =
  "https://www.consentbit.com/consentbit-year-end-sale?utm_source=consentbit-dashboard&utm_medium=banner&utm_campaign=eoy-sale-2026&utm_content=dashboard-banner";
