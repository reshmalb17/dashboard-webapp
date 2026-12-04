/**
 * OFF SWITCH for the "Banner languages" card (Cookie Banner -> General).
 *
 * The card was copied from the Test webapp on 2026-12-02 but must NOT go live yet.
 * While this is `false`:
 *   - the card is not shown on any plan,
 *   - nothing about it is sent when a banner is saved or published,
 *   - a site's stored page languages (if any) are left exactly as they are.
 * So deploying the live webapp with this file as it is changes nothing for customers.
 *
 * To launch (only when told to):
 *   1. deploy the production worker with PAGE_LANGUAGES = "1" (consent-manager/wrangler.toml,
 *      [env.production.vars]); without it the worker ignores the saved languages,
 *   2. set this to `true`,
 *   3. deploy this webapp.
 */
export const BANNER_LANGUAGES_LIVE = true;

/**
 * OFF SWITCH for the "Banner region" card (Cookie Banner -> General, Growth plan):
 * where the GDPR / CCPA banner is shown (Worldwide, Europe / United States, or chosen
 * countries). Copied from the Test webapp on 2026-12-02; must NOT go live yet.
 * While `false` the card is hidden, nothing about it is sent on save, and stored values
 * are left as they are.
 *
 * To launch (only when told to):
 *   1. make sure the production worker that is deployed contains the "Banner region" block
 *      in cdnM.js (it has no flag of its own) WITH the Growth plan check added 2026-12-03
 *      (BANNER_REGION_PLANS), so a saved region only applies on the Growth plan,
 *   2. set this to `true`,
 *   3. deploy this webapp.
 */
export const BANNER_REGION_LIVE = true;

/**
 * OFF SWITCH for the "Google Consent Mode (GCM)" card (Cookie Banner -> General):
 * Advanced / Basic / Off, "Check now" and the console debug toggle. Copied from the Test
 * webapp on 2026-12-03; must NOT go live yet.
 * While `false` the card is hidden, its three settings (gcmSupport, gcmTagsBeforeConsent,
 * gcmDebug) are not sent on save, and stored values are left as they are.
 *
 * To launch (only when told to):
 *   1. deploy the production worker with GCM_TOOLS = "1" (consent-manager/wrangler.toml,
 *      [env.production.vars]); without it "Check now" and the debug toggle do nothing,
 *   2. set this to `true`,
 *   3. deploy this webapp.
 */
export const GCM_CARD_LIVE = true;
