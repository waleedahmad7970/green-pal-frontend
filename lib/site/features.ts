// Switches for parts of the site that are hidden for now.

/** License Fee page (/license-fee), menu link, deposit card and mentions. Set to false to hide them all. */
export const SHOW_FRANCHISE = true;

/** Chat assistant: only on a local server or a site that uses the dev API, never on the live site. */
export const SHOW_CHATBOT =
  process.env.NODE_ENV === "development" ||
  (process.env.NEXT_PUBLIC_API_URL || "").startsWith("https://dev-api.");

/** When the Christmas offer (Pulse 8 Duo) ends: midnight at the end of December 31, 2026, Alberta time */
export const CHRISTMAS_ENDS = new Date("2027-01-01T00:00:00-07:00");

/** Christmas look on the home page (top bar, hero, offer banner, snow). Turns itself off when the offer ends. */
export const showChristmas = () => Date.now() < CHRISTMAS_ENDS.getTime();
