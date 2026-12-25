"use client";

// One "Debit card" / "Credit card" option, drawn like a modern payment card:
// glowing colour layers, a fine pattern, glass edge, Greenpal mark, chip and tap-to-pay waves.
// On a mouse it tilts a little towards the pointer and a light follows it (off for "reduce motion").
// Used by the checkout page and the pay pages (CardChoice), so both look the same.
import { useRef } from "react";
import GPMark from "@/components/GPMark";
import type { CardType } from "./CardChoice";

const LOOK: Record<CardType, { base: string; blobs: [string, string, string]; label: string }> = {
  // midnight Greenpal ink with a green aurora
  debit: {
    base: "bg-[linear-gradient(135deg,#0d3326_0%,#04231A_40%,#010c07_100%)]",
    blobs: ["bg-[#02D683]/30", "bg-[#0ea5a0]/20", "bg-black/40"],
    label: "Debit",
  },
  // bright Greenpal green with a mint shine
  credit: {
    base: "bg-[linear-gradient(135deg,#03c97b_0%,#029a5f_45%,#034d33_100%)]",
    blobs: ["bg-[#b9f7dc]/40", "bg-[#02D683]/50", "bg-[#04231A]/55"],
    label: "Credit",
  },
};

const Chip = () => (
  <svg viewBox="0 0 44 34" className="w-9 sm:w-11 h-auto drop-shadow-sm" aria-hidden="true">
    <defs>
      <linearGradient id="gp-chip" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f6e7a8" />
        <stop offset="0.5" stopColor="#d9b85c" />
        <stop offset="1" stopColor="#f3dc8e" />
      </linearGradient>
    </defs>
    <rect x="0.5" y="0.5" width="43" height="33" rx="6" fill="url(#gp-chip)" stroke="#a9873a" strokeOpacity="0.7" />
    <path d="M0 11h14M0 23h14M30 11h14M30 23h14M14 0v34M30 0v34M14 17h16" stroke="#9c7b30" strokeOpacity="0.75" strokeWidth="1.1" fill="none" />
  </svg>
);

const Contactless = () => (
  <svg viewBox="0 0 24 24" className="w-5 sm:w-6 h-auto text-white/80" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M8.5 8.5a5 5 0 0 1 0 7" />
    <path d="M12 6a8.5 8.5 0 0 1 0 12" />
    <path d="M15.5 3.5a12 12 0 0 1 0 17" />
  </svg>
);

// fine wave lines, like the pattern printed on bank cards
const Waves = () => (
  <svg className="absolute inset-0 w-full h-full opacity-[0.13]" viewBox="0 0 320 200" preserveAspectRatio="none" aria-hidden="true">
    {Array.from({ length: 9 }, (_, i) => (
      <path
        key={i}
        d={`M-10 ${120 + i * 12} C 70 ${60 + i * 12}, 150 ${190 + i * 6}, 330 ${80 + i * 12}`}
        fill="none"
        stroke="white"
        strokeWidth="0.8"
      />
    ))}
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
  const look = LOOK[type];
  const ref = useRef<HTMLButtonElement>(null);

  // tilt + moving light, set straight on the element (no re-render on every mouse move)
  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = ref.current;
    if (!el || e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${(0.5 - y) * 8}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 10}deg`);
    el.style.setProperty("--mx", `${x * 100}%`);
    el.style.setProperty("--my", `${y * 100}%`);
  };
  const onLeave = () => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  return (
    <div className="[perspective:1000px]">
      <button
        ref={ref}
        type="button"
        role="radio"
        aria-checked={selected}
        aria-label={`${look.label} card${total ? `, ${total}` : ""}. ${note}`}
        onClick={onSelect}
        onPointerMove={onMove}
        onPointerLeave={onLeave}
        disabled={disabled}
        style={{ transform: "rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))" }}
        className={`group relative isolate w-full text-left text-white rounded-[18px] sm:rounded-[22px] overflow-hidden
          p-4 sm:p-5 min-h-[168px] sm:min-h-0 sm:aspect-[1.586] flex flex-col justify-between
          transition-[transform,box-shadow,filter,outline-color] duration-300 ease-out will-change-transform
          disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none ${look.base} ${
          selected
            ? "outline outline-2 outline-offset-[3px] outline-[#02d683] shadow-[0_22px_50px_-14px_rgba(2,214,131,0.6)]"
            : "brightness-[.9] hover:brightness-100 shadow-[0_14px_34px_-16px_rgba(4,35,26,0.7)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#02d683]/70"
        }`}
      >
        {/* colour layers */}
        <span aria-hidden="true" className={`absolute -z-10 -top-1/3 -right-1/4 w-3/4 aspect-square rounded-full blur-3xl ${look.blobs[0]}`} />
        <span aria-hidden="true" className={`absolute -z-10 -bottom-1/2 -left-1/4 w-2/3 aspect-square rounded-full blur-3xl ${look.blobs[1]}`} />
        <span aria-hidden="true" className={`absolute -z-10 bottom-0 right-0 w-1/2 aspect-square rounded-full blur-2xl ${look.blobs[2]}`} />
        <span aria-hidden="true" className="absolute -z-10 inset-0">
          <Waves />
        </span>
        {/* big Greenpal mark watermark */}
        <GPMark variant="outline" className="absolute -z-10 -right-6 top-1/2 -translate-y-1/2 w-40 sm:w-48 h-auto text-white/[0.09]" />
        {/* glass edge and top light */}
        <span aria-hidden="true" className="absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/20" />
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/[0.12] to-transparent" />
        {/* light that follows the mouse */}
        <span
          aria-hidden="true"
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(circle_at_var(--mx,50%)_var(--my,0%),rgba(255,255,255,0.22),transparent_45%)]"
        />
        {/* shine that sweeps across on hover */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 -left-1/2 w-1/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/25 to-transparent
            translate-x-0 group-hover:translate-x-[450%] transition-transform duration-[1100ms] ease-out motion-reduce:hidden"
        />

        {/* top: brand + selected */}
        <span className="relative flex items-center justify-between gap-2">
          <span className="flex items-center gap-1.5">
            <GPMark className="w-5 h-4 text-white" />
            <span className="hidden sm:inline font-display font-extrabold text-sm tracking-tight">greenpal</span>
            <span className="sm:hidden font-display font-bold text-[11px] tracking-[0.18em] uppercase">{look.label}</span>
          </span>
          <span
            aria-hidden="true"
            className={`flex items-center justify-center w-6 h-6 rounded-full transition-all duration-300 ${
              selected ? "bg-white text-[#04231A] shadow-md" : "border-2 border-white/50 bg-white/5 backdrop-blur-sm"
            }`}
          >
            {selected && (
              <svg viewBox="0 0 20 20" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 10.5l3.2 3L15 7" />
              </svg>
            )}
          </span>
        </span>

        {/* middle: chip + tap, card type */}
        <span className="relative flex items-center justify-between gap-2 my-2 sm:my-0">
          <span className="flex items-center gap-2">
            <Chip />
            <Contactless />
          </span>
          <span className="hidden sm:inline-block rounded-full bg-white/15 backdrop-blur-md ring-1 ring-inset ring-white/25 px-2.5 py-1 font-display font-bold text-[10px] sm:text-[11px] tracking-[0.18em] uppercase">
            {look.label}
          </span>
        </span>

        {/* bottom: amount + note */}
        <span className="relative block">
          <span className="block font-body text-[10px] sm:text-[11px] uppercase tracking-[0.16em] text-white/70">You pay</span>
          <span className="block font-display font-extrabold text-xl sm:text-[1.7rem] leading-tight tracking-tight [text-shadow:0_1px_12px_rgba(0,0,0,0.18)]">
            {total ?? <span className="text-white/50">•••• ••••</span>}
          </span>
          <span className="block font-body text-[11px] sm:text-xs text-white/85 leading-snug mt-0.5">{note}</span>
        </span>
      </button>
    </div>
  );
}
