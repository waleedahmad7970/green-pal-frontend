import type { CSSProperties } from "react";
import Link from "next/link";
import s from "./ChristmasHero.module.css";
import { OFFER_LINK } from "./ChristmasOffer";

// Festive colours used next to the brand green.
const RED = "#e23a4e";
const GOLD = "#f5c451";
const BULB_COLOURS = [RED, GOLD, "#02d683", "#4fb3ff", "#ffffff"];

/** Custom CSS properties (colour, animation delay) passed to the CSS module. */
const vars = (v: Record<string, string>) => v as CSSProperties;

// The light wire hangs in three loops: 0-333, 333-666, 666-1000 (SVG units, 1000 = full width).
const WIRE_PATH = "M0,8 Q166,58 333,8 Q500,58 666,8 Q833,58 1000,8";
const BULBS = [0, 1, 2].flatMap((loop) =>
  [0.12, 0.3, 0.5, 0.7, 0.88].map((t, i) => {
    const x0 = loop * 333.3;
    const x = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * (x0 + 166.6) + t ** 2 * (x0 + 333.3);
    const y = (1 - t) ** 2 * 8 + 2 * (1 - t) * t * 58 + t ** 2 * 8;
    const n = loop * 5 + i;
    return { left: x / 10, top: y + 2, colour: BULB_COLOURS[n % BULB_COLOURS.length], delay: (n % 4) * 0.45 };
  }),
);

/** Height of the wire (px from the top of the lights strip) at a point across the screen, 0-100%. */
const wireY = (percent: number) => {
  const t = ((percent * 10) % 333.3) / 333.3;
  return 2 * (1 - t) * t * 58 + ((1 - t) ** 2 + t ** 2) * 8;
};

// Ornaments hang from the wire on the right side, away from the text.
const ORNAMENTS = [
  { left: 58, drop: 70, size: 34, c: RED, d: "#8e1426", delay: 0, wide: true },
  { left: 72, drop: 120, size: 44, c: GOLD, d: "#a87a16", delay: 0.6, wide: false },
  { left: 86, drop: 60, size: 30, c: "#02d683", d: "#046b45", delay: 1.1, wide: false },
  { left: 95, drop: 105, size: 38, c: RED, d: "#8e1426", delay: 0.3, wide: true },
];

// Five-point star centred on the tree top.
const STAR = Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 ? 9 : 22;
  const a = (Math.PI / 5) * i - Math.PI / 2;
  return `${(150 + r * Math.cos(a)).toFixed(1)},${(34 + r * Math.sin(a)).toFixed(1)}`;
}).join(" ");

const TREE_LIGHTS = [
  [128, 110, RED], [170, 122, GOLD], [146, 132, "#4fb3ff"],
  [104, 178, GOLD], [150, 196, RED], [192, 172, "#ffffff"], [122, 210, "#4fb3ff"], [178, 206, GOLD],
  [86, 250, RED], [130, 266, GOLD], [168, 278, "#4fb3ff"], [212, 248, RED], [110, 284, "#ffffff"], [196, 286, GOLD],
] as const;

function Tree() {
  return (
    <svg viewBox="0 0 300 372" className={`${s.tree} w-full h-auto`} aria-hidden="true">
      {/* trunk */}
      <rect x="136" y="286" width="28" height="36" rx="3" fill="#6b4226" />
      {/* tiers, bottom first so the upper ones overlap */}
      <path d="M150,150 L52,284 Q150,312 248,284 Z" fill="#086640" />
      <path d="M150,150 L52,284 Q100,298 150,302 Z" fill="#0d7a4d" />
      <path d="M150,96 L76,206 Q150,228 224,206 Z" fill="#0b7a4c" />
      <path d="M150,96 L76,206 Q112,218 150,220 Z" fill="#119160" />
      <path d="M150,48 L98,136 Q150,152 202,136 Z" fill="#0f8a57" />
      <path d="M150,48 L98,136 Q124,145 150,147 Z" fill="#17a66b" />
      {/* bead garlands */}
      <g fill="none" stroke={GOLD} strokeWidth="3.5" strokeLinecap="round" strokeDasharray="0.1 8">
        <path d="M110,120 Q150,142 192,116" />
        <path d="M90,186 Q150,214 212,184" />
        <path d="M68,258 Q150,294 234,254" />
      </g>
      {/* twinkling lights */}
      {TREE_LIGHTS.map(([cx, cy, c], i) => (
        <circle key={i} cx={cx} cy={cy} r="5.5" className={s.light} style={vars({ "--c": c, "--delay": `${(i % 5) * 0.4}s` })} />
      ))}
      {/* star */}
      <polygon points={STAR} fill={GOLD} className={s.star} />

      {/* gifts */}
      <g>
        <rect x="50" y="300" width="74" height="60" rx="4" fill={RED} />
        <rect x="50" y="300" width="74" height="14" rx="3" fill="#c42a3d" />
        <rect x="82" y="300" width="10" height="60" fill={GOLD} />
        <path d="M87,300 C72,282 60,296 87,300 C114,296 102,282 87,300 Z" fill="none" stroke={GOLD} strokeWidth="5" />
      </g>
      <g>
        <rect x="176" y="312" width="66" height="48" rx="4" fill="#02d683" />
        <rect x="176" y="312" width="66" height="12" rx="3" fill="#02b06c" />
        <rect x="204" y="312" width="10" height="48" fill="#ffffff" />
        <path d="M209,312 C196,296 186,308 209,312 C232,308 222,296 209,312 Z" fill="none" stroke="#ffffff" strokeWidth="5" />
        {/* tiny charging bolt: it's a power bank gift */}
        <path d="M192,330 l-6,12 h6 l-3,10 l10,-14 h-6 l4,-8 Z" fill="#04231a" />
      </g>
      <g>
        <rect x="122" y="328" width="52" height="34" rx="4" fill={GOLD} />
        <rect x="143" y="328" width="9" height="34" fill={RED} />
        <rect x="122" y="340" width="52" height="8" fill={RED} />
      </g>
    </svg>
  );
}

/** Christmas version of the home hero: string lights, ornaments, tree with gifts and a snowy ground. */
export default function ChristmasHero() {
  return (
    <section id="top" className={`${s.hero} min-h-[100svh] flex items-end`}>
      {/* string lights + ornaments, just under the header */}
      <div className="absolute inset-x-0 top-[132px] md:top-[124px] z-[1]" aria-hidden="true">
        <div className={s.lights}>
          <svg className={s.wire} viewBox="0 0 1000 70" preserveAspectRatio="none" fill="none" strokeWidth="2">
            <path d={WIRE_PATH} vectorEffect="non-scaling-stroke" />
          </svg>
          {BULBS.map((b, i) => (
            <span
              key={i}
              className={s.bulb}
              style={{ left: `${b.left}%`, top: b.top, ...vars({ "--c": b.colour, "--delay": `${b.delay}s` }) }}
            />
          ))}
        </div>
        {ORNAMENTS.map((o, i) => (
          <div
            key={i}
            className={`${s.ornament} ${o.wide ? "hidden lg:block" : "hidden md:block"}`}
            style={{ left: `${o.left}%`, top: wireY(o.left), ...vars({ "--delay": `${o.delay}s` }) }}
          >
            <div className={s.string} style={{ height: o.drop }} />
            <div className={s.ball} style={{ width: o.size, height: o.size, ...vars({ "--c": o.c, "--d": o.d }) }} />
          </div>
        ))}
      </div>

      <div className="container-edit relative z-10 grid md:grid-cols-[1.2fr_0.8fr] items-end gap-6 md:gap-10 pt-56 md:pt-60 pb-10 md:pb-14 w-full">
        <div className="pb-14 md:pb-20">
          <p
            className={`${s.rise} inline-flex items-center gap-2 rounded-full bg-[#e23a4e] text-white px-4 py-1.5 font-body text-sm font-semibold shadow-[0_8px_20px_rgba(226,58,78,0.3)]`}
          >
            <span aria-hidden="true">🎄</span> Season&apos;s Greetings from Greenpal
          </p>

          <h1 className="mt-6 font-display font-extrabold text-[clamp(3rem,7.5vw,7.5rem)] leading-[0.92] tracking-[-0.02em]">
            <span className={`${s.rise} block`} style={vars({ "--delay": "0.1s" })}>
              Stay Charged.
            </span>
            <span className={`${s.rise} block pb-2`} style={vars({ "--delay": "0.2s" })}>
              Keep <span className={s.title}>Moving.</span>
            </span>
          </h1>

          <p
            className={`${s.rise} mt-6 font-body text-lg md:text-xl text-muted max-w-lg`}
            style={vars({ "--delay": "0.35s" })}
          >
            Rent a Greenpal power bank in seconds.
            <br />
            <span className="text-[#02D683]">Stay charged. Keep moving.</span>
            <br />
            Pay by the hour - a portable power bank when you need it.
          </p>

          <div
            className={`${s.rise} mt-8 flex flex-col sm:flex-row gap-4`}
            style={vars({ "--delay": "0.5s" })}
          >
            <a
              href="/contact"
              className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-signal text-ink font-body font-bold text-base transition-transform duration-300 hover:scale-105 shadow-[0_10px_20px_rgba(2,214,131,0.2)]"
            >
              Host a Greenpal Station
            </a>
            <Link
              href="/products?category=swag"
              className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#e23a4e] text-white font-body font-bold text-base transition-transform duration-300 hover:scale-105 shadow-[0_10px_20px_rgba(226,58,78,0.25)]"
            >
              <span aria-hidden="true">🎁</span> Shop Holiday Swag
            </Link>
          </div>
          <Link
            href={OFFER_LINK}
            className={`${s.rise} mt-5 inline-block font-body text-sm font-semibold underline underline-offset-4 hover:text-[#02D683]`}
            style={vars({ "--delay": "0.6s" })}
          >
            Or get 2 Pulse 8 stations for CAD $1,600 →
          </Link>
        </div>

        <div className={`${s.treeIn} mx-auto w-60 sm:w-72 md:w-full max-w-[400px] -mb-2`}>
          <Tree />
        </div>
      </div>

      {/* snowy ground */}
      <svg className={s.ground} viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
        <path className={s.groundBack} d="M0,70 C180,30 360,80 560,55 C760,30 940,85 1140,60 C1280,45 1380,55 1440,50 L1440,120 L0,120 Z" />
        <path className={s.groundFront} d="M0,92 C220,62 420,104 660,84 C880,66 1060,106 1260,86 C1350,78 1410,82 1440,80 L1440,120 L0,120 Z" />
      </svg>
    </section>
  );
}
