// Answers the chat gives without any AI. Prices of the Co-Invest tiers, products and
// locations come from the database; the rest is the same wording the site pages use.
import type { ChatLink, ChatReply } from "./types";
import { SHOW_FRANCHISE } from "@/lib/site/features";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export const WHATSAPP_URL = "https://wa.me/+17807195725";
const WHATSAPP: ChatLink = { label: "WhatsApp us", href: WHATSAPP_URL };
const CONTACT: ChatLink = { label: "Contact page", href: "/contact" };

// Plain fetch, not apiClient: a failed lookup here must not pop up an error toast
async function getList(path: string): Promise<any[]> {
  const res = await fetch(`${API_URL}${path}`, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(`${path} answered ${res.status}`);
  const body = await res.json();
  return Array.isArray(body?.data) ? body.data : [];
}

const bullets = (lines: string[]) => lines.map((l) => `• ${l}`).join("\n");

async function coInvest(): Promise<ChatReply> {
  const links = [{ label: "See Co-Invest plans", href: "/plans" }];
  const tiers = (await getList("/plan-tiers").catch(() => [])).filter((t) => t.isActive !== false);
  if (!tiers.length) {
    return { text: "With Co-Invest you fund part of a Greenpal station and share the rental revenue. The plans and prices are on the Co-Invest page.", links };
  }
  const lines = tiers.map((t) => `${t.name}: $${Number(t.price).toLocaleString("en-CA")} (${t.slots} power banks)`);
  return { text: `With Co-Invest you fund part of a Greenpal station and share the rental revenue.\n\n${bullets(lines)}`, links };
}

async function products(): Promise<ChatReply> {
  const links = [
    { label: "View products", href: "/products" },
    { label: "EV charging", href: "/ev-products" },
  ];
  const all = (await getList("/products").catch(() => [])).filter((p) => p.isActive !== false && p.productLine !== "ev");
  if (!all.length) return { text: "You can see all our charging stations on the Products page, and our EV chargers on the EV Charging page.", links };
  const shown = all.slice(0, 6).map((p) => String(p.model).trim());
  const more = all.length - shown.length;
  return { text: `Our power bank stations:\n\n${bullets(shown)}${more > 0 ? `\n\nand ${more} more on the Products page.` : ""}`, links };
}

async function evCharging(): Promise<ChatReply> {
  const links = [{ label: "EV charging", href: "/ev-products" }];
  const ev = (await getList("/products").catch(() => [])).filter((p) => p.isActive !== false && p.productLine === "ev");
  if (!ev.length) return { text: "You can see our EV chargers on the EV Charging page.", links };
  const lines = ev.map((p) => {
    const name = String(p.productName || p.model).trim();
    return p.purchaseType === "buy" && p.price > 0 ? `${name}: $${Number(p.price).toLocaleString("en-CA")} CAD` : name;
  });
  return { text: `Our EV chargers:\n\n${bullets(lines)}`, links };
}

async function locations(question: string): Promise<ChatReply> {
  const links = [{ label: "See the map", href: "/contact" }, WHATSAPP];
  const live = (await getList("/locations").catch(() => [])).filter((l) => l.status === "live");
  if (!live.length) return { text: "Our live stations are shown on the map on our Contact page.", links };

  const cityOf = (l: any) => String(l.city || "").split(",")[0].trim();
  const asked = live.filter((l) => cityOf(l) && question.includes(cityOf(l).toLowerCase()));
  const list = asked.length ? asked : live;
  const lines = list.slice(0, 5).map((l) => `${String(l.name).trim()}, ${String(l.city).trim()}`);
  const more = list.length - lines.length;
  const intro = asked.length ? `Live stations in ${cityOf(asked[0])}:` : "Our live stations:";
  return { text: `${intro}\n\n${bullets(lines)}${more > 0 ? `\n\nand ${more} more on the map.` : ""}`, links };
}

interface Topic {
  /** Each pattern found in the question is worth one point; the topic with the most points answers */
  patterns: RegExp[];
  answer: ChatReply | ((question: string) => Promise<ChatReply>);
}

const TOPICS: Topic[] = [
  ...(SHOW_FRANCHISE ? [{
    patterns: [/franchis|licen[sc]e/, /territor/, /\b(own|start|open)\b.*\bbusiness\b/, /\btraining\b/, /\bexperience\b/],
    answer: {
      text: "The license fee starts from $1,000 CAD and includes your territory registration and training. With one Pulse 8 station and 8 power banks ($1,000), the Launch package is $2,000 CAD in total.\n\nYou pay $600 on order and $1,400 on shipment. You keep 80% of net rental revenue. Income is not guaranteed.",
      links: [{ label: "License details", href: "/license-fee" }, CONTACT],
    },
  }] : []),
  {
    patterns: [/co-? ?invest/, /invest/, /\b(tier|plan)s?\b/, /partner/],
    answer: coInvest,
  },
  {
    patterns: [/\bevs?\b/, /electric (car|vehicle)/, /\bcar\b/, /volt/, /tesla/, /wall ?box/],
    answer: evCharging,
  },
  {
    patterns: [/broken?\b/, /\bbreaks?\b/, /\blost\b/, /missing/, /stolen/, /not work/, /problem/, /\bissue/, /refund/, /charged (me )?twice/],
    answer: {
      text: "Sorry about that. Please message us on WhatsApp, call 780-719-5725 or email info@thegreenpal.ca, and tell us which station you used so we can help.",
      links: [WHATSAPP, { label: "Call us", href: "tel:+17807195725" }, { label: "Email us", href: "mailto:info@thegreenpal.ca" }],
    },
  },
  {
    patterns: [/venue/, /\bhost\b/, /my (shop|store|bar|gym|restaurant|cafe|clinic|hotel|salon)/, /\bearn/, /branding|\blogo\b/, /\bscreen\b/],
    answer: {
      text: "Venues share revenue on every rental and get their own branding and promos on the station screen.\n\nWe match the size to your traffic: Pulse 8 for under 50 visitors a day, Pulse 12 for 50-200, Pulse 24 for 200-1,000 and Pulse 48 for over 1,000.",
      links: [{ label: "Host a station", href: "/contact" }, WHATSAPP],
    },
  },
  {
    patterns: [/\bevents?\b/, /festival/, /conference/, /concert/, /wedding/],
    answer: {
      text: "Yes, we bring charging stations to events. The Events page shows the station options, and you can book a call with us there.",
      links: [{ label: "Events", href: "/event" }, CONTACT],
    },
  },
  {
    patterns: [/\bwhere\b/, /location/, /near/, /branch/, /\bmap\b/, /\bcit(y|ies)\b/, /edmonton|calgary|chilliwack/],
    answer: locations,
  },
  {
    patterns: [/how (does|do|to|can).*(work|rent|use|charge|return)/, /\brent/, /\bscan\b/, /\breturn/, /power ?bank/, /per hour|hourly/, /how much.*(charge|rent|power)/],
    answer: {
      text: "1. Scan the QR code on any Greenpal Pulse station.\n2. Pick up a portable power bank. You pay by the hour.\n3. Charge your phone anywhere.\n4. Drop it at any Greenpal station when you're done.",
    },
  },
  {
    patterns: [/products?\b/, /station/, /\bpulse\b/, /\bsizes?\b/, /\bbuy\b/, /catalog/],
    answer: products,
  },
  {
    patterns: [/\border/, /\btrack/, /deliver/, /shipp/, /invoice/],
    answer: {
      text: "Log in to see your orders and their status under My Orders. For anything else about an order, message our team.",
      links: [{ label: "My Orders", href: "/orders" }, WHATSAPP],
    },
  },
  {
    patterns: [/contact/, /phone number/, /\bcall\b/, /e-?mail/, /whats ?app/, /\b(human|person|agent|someone)\b/, /support/],
    answer: {
      text: "You can reach our team at 780-719-5725 or info@thegreenpal.ca, or message us on WhatsApp.",
      links: [WHATSAPP, { label: "Call us", href: "tel:+17807195725" }, CONTACT],
    },
  },
  {
    patterns: [/\b(price|prices|pricing|cost|costs|how much|fee|fees)\b/],
    answer: {
      text: "Renting a power bank is paid by the hour. What would you like the price of?",
      links: [
        ...(SHOW_FRANCHISE ? [{ label: "License fee", href: "/license-fee" }] : []),
        { label: "Co-Invest", href: "/plans" },
        { label: "EV charging", href: "/ev-products" },
      ],
    },
  },
  {
    patterns: [/^(hi|hey|hello|salam|assalam|good (morning|afternoon|evening))\b/],
    answer: { text: "Hi! Ask me about renting a power bank, our locations, products, the license fee, Co-Invest or EV charging." },
  },
  {
    patterns: [/\b(thanks|thank you|thx)\b/],
    answer: { text: "You're welcome! Anything else I can help with?" },
  },
];

const NO_ANSWER: ChatReply = {
  text: "I don't have an answer for that yet. Our team can help you on WhatsApp or through the contact page.",
  links: [WHATSAPP, CONTACT],
};

export async function builtInAnswer(message: string): Promise<ChatReply> {
  const question = message.toLowerCase().trim();
  let best: Topic | null = null;
  let bestScore = 0;
  for (const topic of TOPICS) {
    const score = topic.patterns.filter((p) => p.test(question)).length;
    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  }
  if (!best) return NO_ANSWER;
  return typeof best.answer === "function" ? best.answer(question) : best.answer;
}
