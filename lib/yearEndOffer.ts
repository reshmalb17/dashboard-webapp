/**
 * Year-End Sale — shared dates for the dashboard top bar and popup.
 * Design: Claude Design canvas "ConsentBit EOY Sale — Social Posters".
 * Presentation only: no coupon is created or applied by these components.
 */

/** Sale goes live 2026-12-10 00:00 (+04:00), same instant as the countdown in the design. */
export const YEAR_END_SALE_STARTS_AT = Date.parse("2026-12-10T00:00:00+04:00");

/** TODO confirm: the design gives no end date. Bar and popup hide from this instant. */
export const YEAR_END_SALE_ENDS_AT = Date.UTC(2027, 0, 1, 0, 0, 0);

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
