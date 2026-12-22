// Switches for parts of the site that are hidden for now.

/** License Fee page (/license-fee), menu link, deposit card and mentions. Set to false to hide them all. */
export const SHOW_FRANCHISE = true;

/** Chat assistant: only on a local server or a site that uses the dev API, never on the live site. */
export const SHOW_CHATBOT =
  process.env.NODE_ENV === "development" ||
  (process.env.NEXT_PUBLIC_API_URL || "").startsWith("https://dev-api.");

/** Christmas look on the home page: top bar, hero greeting and falling snow. Set to false after the holidays. */
export const SHOW_CHRISTMAS = true;
