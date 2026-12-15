import type { ReactNode } from "react";
import { SOCIAL_LINKS, type SocialName } from "@/lib/site/socialLinks";

const ICONS: Record<SocialName, ReactNode> = {
  Instagram: (
    <>
      <rect x="2" y="2" width="20" height="20" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" />
    </>
  ),
  Facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
  LinkedIn: (
    <>
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </>
  ),
  TikTok: <path d="M9 12a4 4 0 1 0 4 4V3a6 6 0 0 0 6 6" />,
};

export default function SocialLinks() {
  const links = SOCIAL_LINKS.filter((l) => l.url);
  if (!links.length) return null;
  return (
    <ul className="flex flex-wrap gap-3">
      {links.map((l) => (
        <li key={l.name}>
          <a
            href={l.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Greenpal on ${l.name}`}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-signal text-white transition-colors hover:bg-signal-dim"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {ICONS[l.name]}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
