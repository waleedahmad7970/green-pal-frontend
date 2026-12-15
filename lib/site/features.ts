// Switches for parts of the site that are hidden for now.

/** Franchise page, menu link, deposit card and mentions. Set to true to bring them all back. */
export const SHOW_FRANCHISE = false;

/** Chat assistant: only on a local server or a site that uses the dev API, never on the live site. */
export const SHOW_CHATBOT =
  process.env.NODE_ENV === "development" ||
  (process.env.NEXT_PUBLIC_API_URL || "").startsWith("https://dev-api.");
