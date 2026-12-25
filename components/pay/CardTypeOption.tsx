"use client";

// One "Debit card" / "Credit card" option, drawn like a real payment card (chip, tap-to-pay waves).
// Used by the checkout page and the pay pages (CardChoice), so both look the same.
import type { CardType } from "./CardChoice";

const STYLE: Record<CardType, { bg: string; label: string }> = {
  // dark Greenpal ink with a green glow
  debit: {
    bg: "bg-[radial-gradient(120%_140%_at_100%_0%,#0B3A2A_0%,#04231A_55%,#021610_100%)]",
    label: "DEBIT",
  },
  // deep Greenpal green
  credit: {
    bg: "bg-[radial-gradient(120%_140%_at_100%_0%,#02D683_0%,#02A868_40%,#04231A_100%)]",
    label: "CREDIT",
  },
};

const Chip = () => (
  <svg viewBox="0 0 40 30" className="w-8 sm:w-10 h-auto" aria-hidden="true">
    <rect
      x="0.5"
      y="0.5"
      width="39"
      height="29"
      rx="5"
      fill="#e9cf7a"
      stroke="#b8963a"
    />
    <path
      d="M0 10h13M0 20h13M27 10h13M27 20h13M13 0v30M27 0v30M13 15h14"
      stroke="#b8963a"
      strokeWidth="1.2"
      fill="none"
    />
  </svg>
);

const Contactless = () => (
  <svg
    viewBox="0 0 24 24"
    className="w-5 sm:w-6 h-auto opacity-80"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <path d="M8.5 8.5a5 5 0 0 1 0 7" />
    <path d="M12 6a8.5 8.5 0 0 1 0 12" />
    <path d="M15.5 3.5a12 12 0 0 1 0 17" />
  </svg>
);

export default function CardTypeOption({
  type,
  selected,
  total,
  note,
  onSelect,
  disabled,
}: {
  type: CardType;
  selected: boolean;
  total?: string; // formatted, e.g. "$1,785.00"; hidden while it is not known yet
  note: string;
  onSelect: () => void;
  disabled?: boolean;
}) {
  const s = STYLE[type];
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={`${type === "debit" ? "Debit" : "Credit"} card${total ? `, ${total}` : ""}. ${note}`}
      onClick={onSelect}
      disabled={disabled}
      className={`relative w-full text-left text-white rounded-2xl overflow-hidden p-3.5 sm:p-5 min-h-[150px] sm:min-h-0 sm:aspect-[1.586] flex flex-col justify-between
        shadow-lg transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#02d683] focus-visible:ring-offset-2 ${s.bg} ${
          selected
            ? "outline outline-2 outline-offset-[3px] outline-[#02d683] -translate-y-1 shadow-xl"
            : "opacity-90 hover:opacity-100 hover:-translate-y-0.5"
        }`}
    >
      {/* soft shine */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-1/4 -top-1/2 w-3/4 h-[200%] rotate-12 bg-white/[0.06]"
      />

      <span className="relative flex items-start justify-between gap-2">
        <span className="font-display font-bold tracking-[0.18em] text-[11px] sm:text-xs text-white/85">
          {s.label}
        </span>
        {selected ? (
          <span
            className="flex items-center justify-center w-6 h-6 rounded-full bg-white text-[#04231A] shadow"
            aria-hidden="true"
          >
            <svg
              viewBox="0 0 20 20"
              className="w-3.5 h-3.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 10.5l3.2 3L15 7" />
            </svg>
          </span>
        ) : (
          <span
            className="w-6 h-6 rounded-full border-2 border-white/40"
            aria-hidden="true"
          />
        )}
      </span>

      <span className="relative flex items-center gap-2.5 my-2 sm:my-0">
        <Chip />
        <Contactless />
      </span>

      <span className="relative block">
        <span className="block font-display font-extrabold text-lg sm:text-2xl leading-tight tracking-tight">
          {total ?? <span className="text-white/50">•••• ••••</span>}
        </span>
        <span className="flex items-end justify-between gap-2 mt-1">
          <span className="font-body text-[11px] sm:text-xs text-white/80 leading-snug">
            {note}
          </span>
          <span className="hidden sm:inline font-display font-semibold text-xs text-white/90 whitespace-nowrap">
            {type === "debit" ? "Debit card" : "Credit card"}
          </span>
        </span>
      </span>
    </button>
  );
}
