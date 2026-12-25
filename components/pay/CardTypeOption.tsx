"use client";

// One "Debit card" / "Credit card" option, drawn like a premium bank card:
// rich colour blend, dotted world map, embossed numbers, hologram, chip and tap-to-pay waves.
// On a mouse it tilts a little towards the pointer and a light follows it (off for "reduce motion").
// Used by the checkout page and the pay pages (CardChoice), so both look the same.
import { useRef } from "react";
import GPMark from "@/components/GPMark";
import type { CardType } from "./CardChoice";

const LOOK: Record<CardType, { base: string; glow: string; label: string; fee: string; last4: string }> = {
  // midnight Greenpal ink into ocean teal
  debit: {
    base: "bg-[linear-gradient(125deg,#021610_0%,#04231A_28%,#065f46_62%,#0e7490_100%)]",
    glow: "bg-[#22d3ee]/30",
    label: "Debit",
    fee: "No fee",
    last4: "0000",
  },
  // Greenpal signal green into deep blue
  credit: {
    base: "bg-[linear-gradient(125deg,#04231A_0%,#02A868_30%,#02D683_55%,#0891b2_82%,#1e3a8a_100%)]",
    glow: "bg-[#bef264]/35",
    label: "Credit",
    fee: "+2%",
    last4: "0002",
  },
};

// Rough world map as dot rows: [row, [from, to] column ranges] on a 60 x 25 grid (6° per column)
const LAND: [number, [number, number][]][] = [
  [0, [[22, 26], [45, 52]]],
  [1, [[10, 17], [21, 26], [40, 55]]],
  [2, [[2, 6], [7, 19], [21, 25], [30, 33], [34, 58]]],
  [3, [[2, 20], [22, 24], [26, 26], [30, 59]]],
  [4, [[6, 13], [15, 19], [29, 57]]],
  [5, [[5, 20], [29, 29], [30, 55]]],
  [6, [[5, 21], [29, 54]]],
  [7, [[6, 19], [29, 53]]],
  [8, [[6, 18], [28, 52], [53, 53]]],
  [9, [[7, 16], [27, 50]]],
  [10, [[8, 14], [27, 38], [37, 40], [41, 45], [46, 50]]],
  [11, [[10, 13], [27, 39], [42, 44], [46, 49]]],
  [12, [[12, 14], [27, 38], [43, 43], [46, 48], [50, 50]]],
  [13, [[16, 20], [28, 37], [47, 48]]],
  [14, [[16, 21], [29, 37], [46, 52]]],
  [15, [[16, 22], [31, 37], [47, 53]]],
  [16, [[16, 23], [32, 37], [49, 54]]],
  [17, [[17, 23], [32, 37], [38, 38], [51, 54]]],
  [18, [[18, 23], [32, 36], [38, 38], [49, 55]]],
  [19, [[18, 22], [32, 36], [49, 55]]],
  [20, [[18, 21], [32, 35], [49, 55]]],
  [21, [[18, 21], [33, 34], [50, 54]]],
  [22, [[18, 20], [53, 53], [58, 58]]],
  [23, [[18, 19], [58, 58]]],
  [24, [[18, 18]]],
];

const WorldDots = () => (
  <svg viewBox="0 0 600 250" className="absolute inset-x-0 top-[12%] w-full h-[80%] opacity-[0.24]" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    {LAND.flatMap(([row, ranges]) =>
      ranges.flatMap(([a, b]) =>
        Array.from({ length: b - a + 1 }, (_, i) => (
          <circle key={`${row}-${a + i}`} cx={(a + i) * 10 + 5} cy={row * 10 + 5} r="2.6" fill="white" />
        )),
      ),
    )}
  </svg>
);

const Chip = () => (
  <svg viewBox="0 0 44 34" className="w-[14cqw] h-auto drop-shadow-md" aria-hidden="true">
    <defs>
      <linearGradient id="gp-chip" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fbf0c0" />
        <stop offset="0.45" stopColor="#d9b85c" />
        <stop offset="1" stopColor="#f5e09a" />
      </linearGradient>
    </defs>
    <rect x="0.5" y="0.5" width="43" height="33" rx="6" fill="url(#gp-chip)" stroke="#a9873a" strokeOpacity="0.7" />
    <path d="M0 11h14M0 23h14M30 11h14M30 23h14M14 0v34M30 0v34M14 17h16" stroke="#9c7b30" strokeOpacity="0.75" strokeWidth="1.1" fill="none" />
  </svg>
);

const Contactless = () => (
  <svg viewBox="0 0 24 24" className="w-[7.5cqw] h-auto text-white/85" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M8.5 8.5a5 5 0 0 1 0 7" />
    <path d="M12 6a8.5 8.5 0 0 1 0 12" />
    <path d="M15.5 3.5a12 12 0 0 1 0 17" />
  </svg>
);

// raised metal-like letters, as pressed into a real card
const EMBOSS = "[text-shadow:0_1px_0_rgba(255,255,255,0.35),0_-1px_0_rgba(0,0,0,0.45),0_2px_4px_rgba(0,0,0,0.35)]";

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
  note: string; // shown under the card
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
    el.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 12}deg`);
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
    <div className="relative [perspective:1100px]">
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
        style={{ transform: "rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg))", containerType: "inline-size" }}
        className={`group relative isolate block w-full text-left text-white rounded-[16px] sm:rounded-[20px] overflow-hidden
          aspect-[1.586] transition-[transform,box-shadow,filter,outline-color] duration-300 ease-out will-change-transform
          disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none ${look.base} ${
          selected
            ? "outline outline-2 outline-offset-[3px] outline-[#02d683] shadow-[0_24px_50px_-14px_rgba(4,35,26,0.65),0_0_0_1px_rgba(2,214,131,0.2)]"
            : "brightness-[.88] saturate-[.85] hover:brightness-100 hover:saturate-100 shadow-[0_16px_34px_-16px_rgba(4,35,26,0.7)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#02d683]/70"
        }`}
      >
        {/* colour depth, world map, Greenpal watermark */}
        <span aria-hidden="true" className={`absolute -z-10 -top-1/2 right-0 w-2/3 aspect-square rounded-full blur-3xl ${look.glow}`} />
        <span aria-hidden="true" className="absolute -z-10 -bottom-1/2 -left-1/4 w-2/3 aspect-square rounded-full blur-3xl bg-black/30" />
        <span aria-hidden="true" className="absolute -z-10 inset-0">
          <WorldDots />
        </span>
        <GPMark variant="outline" className="absolute -z-10 -left-[10cqw] -bottom-[12cqw] w-[55cqw] h-auto text-white/[0.07]" />
        {/* glass edge and top light */}
        <span aria-hidden="true" className="absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-white/25" />
        <span aria-hidden="true" className="absolute inset-x-0 top-0 h-2/5 bg-gradient-to-b from-white/[0.16] to-transparent" />
        {/* light that follows the mouse */}
        <span
          aria-hidden="true"
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(circle_at_var(--mx,50%)_var(--my,0%),rgba(255,255,255,0.25),transparent_45%)]"
        />
        {/* shine that sweeps across on hover */}
        <span
          aria-hidden="true"
          className="absolute inset-y-0 -left-1/2 w-1/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/25 to-transparent
            translate-x-0 group-hover:translate-x-[450%] transition-transform duration-[1100ms] ease-out motion-reduce:hidden"
        />

        <span className="absolute inset-0 p-[6cqw] flex flex-col justify-between">
          {/* top: chip + tap, bank name */}
          <span className="flex items-start justify-between gap-2">
            <span className="flex items-center gap-[2.5cqw] mt-[1cqw]">
              <Chip />
              <Contactless />
            </span>
            <span className="text-right leading-none">
              <span className={`flex items-center justify-end gap-1 font-display font-extrabold text-[max(11px,6.2cqw)] tracking-tight ${EMBOSS}`}>
                <GPMark className="w-[6.5cqw] h-[5cqw] text-white" />
                greenpal
              </span>
              <span className="block mt-[1.4cqw] font-display font-bold text-[max(8px,3.6cqw)] tracking-[0.22em] uppercase text-white/85">
                {look.label}
              </span>
            </span>
          </span>

          {/* middle: embossed number + hologram */}
          <span className="flex items-center justify-between gap-2">
            <span className={`block font-mono font-semibold text-[5.4cqw] tracking-[0.08em] whitespace-nowrap overflow-hidden text-white/95 ${EMBOSS}`}>
              •••• •••• •••• {look.last4}
            </span>
            <span
              aria-hidden="true"
              className="block shrink-0 w-[12cqw] h-[8cqw] rounded-[1.6cqw] ring-1 ring-white/40 shadow-inner bg-[conic-gradient(from_120deg,#e5e7eb,#a7f3d0,#bae6fd,#f5d0fe,#fde68a,#e5e7eb)] opacity-90"
            />
          </span>

          {/* bottom: you pay + fee */}
          <span className="flex items-end justify-between gap-2">
            <span className="min-w-0">
              <span className="block font-body text-[max(7px,3.3cqw)] uppercase tracking-[0.2em] text-white/75">You pay</span>
              <span className={`block font-display font-extrabold text-[9.5cqw] leading-tight tracking-tight whitespace-nowrap ${EMBOSS}`}>
                {total ?? <span className="text-white/60">•••••</span>}
              </span>
            </span>
            <span className="text-right shrink-0">
              <span className="block font-body text-[max(7px,3.3cqw)] uppercase tracking-[0.2em] text-white/75">Card fee</span>
              <span className={`block font-mono font-bold text-[max(10px,5cqw)] ${EMBOSS}`}>{look.fee}</span>
            </span>
          </span>
        </span>
      </button>

      {/* selected tick, outside the card corner */}
      <span
        aria-hidden="true"
        className={`absolute -top-2 -right-2 z-10 flex items-center justify-center w-7 h-7 rounded-full shadow-lg transition-all duration-300 ${
          selected ? "bg-[#02d683] text-[#04231A] scale-100 opacity-100" : "scale-50 opacity-0"
        }`}
      >
        <svg viewBox="0 0 20 20" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 10.5l3.2 3L15 7" />
        </svg>
      </span>

      {/* fee note under the card */}
      <p className={`mt-2.5 font-body text-xs leading-snug ${selected ? "text-current font-medium" : "text-muted"}`}>
        <span className="font-semibold">{look.label} card</span> · {note}
      </p>
    </div>
  );
}
