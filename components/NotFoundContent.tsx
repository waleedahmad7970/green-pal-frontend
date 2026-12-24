import Link from "next/link";

// The 404 page body: a power bank that ran out of charge, and ways back into the site.
// Used by app/not-found.tsx (any unknown address) and app/(site)/not-found.tsx (e.g. a product that no longer exists).
const LINKS = [
  { href: "/products", label: "Shop power banks", note: "Stations and accessories" },
  { href: "/ev-products", label: "EV charging", note: "Home and business chargers" },
  { href: "/contact", label: "Talk to us", note: "We reply within a day" },
];

export default function NotFoundContent() {
  return (
    <section className="relative overflow-hidden bg-surface min-h-[80vh] flex items-center pt-32 pb-24">
      {/* soft green glow */}
      <div aria-hidden className="pointer-events-none absolute -top-32 left-1/2 -translate-x-1/2 h-[480px] w-[480px] rounded-full bg-signal/15 blur-3xl" />

      <div className="relative max-w-3xl mx-auto px-6 text-center">
        {/* A power bank with one blinking bar left */}
        <div className="flex justify-center mb-8" aria-hidden>
          <svg width="150" height="78" viewBox="0 0 150 78" fill="none" className="drop-shadow-sm">
            <rect x="3" y="3" width="128" height="72" rx="16" className="stroke-ink dark:stroke-sand" strokeWidth="5" />
            <rect x="134" y="26" width="12" height="26" rx="4" className="fill-ink dark:fill-sand" />
            <rect x="14" y="14" width="22" height="50" rx="7" fill="#ef4444" className="animate-pulse" />
            <path d="M74 18 L60 42 H72 L66 60 L84 34 H72 L78 18 Z" className="fill-signal" />
          </svg>
        </div>

        <p className="font-display font-extrabold text-[96px] sm:text-[140px] leading-none tracking-tight text-ink dark:text-sand">
          4<span className="text-signal">0</span>4
        </p>
        <h1 className="font-display font-extrabold text-2xl sm:text-4xl mt-4 text-ink dark:text-sand">
          This page ran out of charge.
        </h1>
        <p className="font-body text-muted text-base sm:text-lg mt-4 max-w-xl mx-auto">
          The page you&apos;re looking for has moved, been unplugged, or never existed. Let&apos;s get you back to full power.
        </p>

        <div className="flex flex-wrap justify-center gap-3 mt-8">
          <Link
            href="/"
            className="px-7 py-3.5 rounded-full bg-signal text-ink font-display font-bold hover:scale-[1.03] active:scale-95 transition-transform shadow-md"
          >
            Back to home
          </Link>
          <Link
            href="/products"
            className="px-7 py-3.5 rounded-full border line-rule font-display font-bold text-ink dark:text-sand hover:border-signal transition-colors"
          >
            Browse products
          </Link>
        </div>

        <div className="grid sm:grid-cols-3 gap-3 mt-12 text-left">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="group rounded-2xl border line-rule bg-card px-5 py-4 hover:border-signal transition-colors"
            >
              <span className="flex items-center justify-between font-display font-bold text-ink dark:text-sand">
                {l.label}
                <span className="text-signal transition-transform group-hover:translate-x-1">→</span>
              </span>
              <span className="block font-body text-xs text-muted mt-1">{l.note}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
