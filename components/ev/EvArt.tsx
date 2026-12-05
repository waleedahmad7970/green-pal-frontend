// Drawn illustrations for the EV page banners and category tiles.
// Pure SVG in the brand colours, so they stay sharp at any size and need no photos.

const SIGNAL = "#02D683";
const INK = "#04231A";
const INK_SOFT = "#0B3A2A";
const SAND = "#F6F3EC";

// Side view of a car, about 260 x 92
function Car({ x, y, body = SAND, glass = INK_SOFT, wheel = INK }: { x: number; y: number; body?: string; glass?: string; wheel?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        d="M8 70 C8 58 16 52 30 50 L72 45 C90 29 112 21 140 21 L168 21 C194 21 212 31 230 45 L250 49 C260 51 264 59 264 70 L264 76 L8 76 Z"
        fill={body}
      />
      <path d="M84 45 C98 33 114 27 140 27 L150 27 L150 45 Z" fill={glass} />
      <path d="M158 27 L168 27 C186 27 200 34 214 45 L158 45 Z" fill={glass} />
      <rect x="236" y="56" width="18" height="6" rx="3" fill={SIGNAL} />
      <circle cx="64" cy="76" r="19" fill={wheel} />
      <circle cx="64" cy="76" r="8" fill="#E9F7F0" />
      <circle cx="210" cy="76" r="19" fill={wheel} />
      <circle cx="210" cy="76" r="8" fill="#E9F7F0" />
    </g>
  );
}

// Wall charger box with a glowing status ring
function WallBox({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`}>
      <rect x="0" y="0" width="78" height="120" rx="18" fill="url(#ev-box)" stroke={SIGNAL} strokeOpacity="0.35" />
      <circle cx="39" cy="42" r="19" fill="none" stroke={SIGNAL} strokeWidth="4" className="ev-art-pulse" />
      <path d="M41 30 L32 45 L40 45 L36 55 L47 39 L39 39 Z" fill={SIGNAL} />
      <rect x="18" y="80" width="42" height="22" rx="8" fill={INK} stroke={SIGNAL} strokeOpacity="0.25" />
    </g>
  );
}

function Defs() {
  return (
    <defs>
      <linearGradient id="ev-box" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#14553E" />
        <stop offset="1" stopColor={INK} />
      </linearGradient>
      <radialGradient id="ev-glow" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor={SIGNAL} stopOpacity="0.55" />
        <stop offset="1" stopColor={SIGNAL} stopOpacity="0" />
      </radialGradient>
      <linearGradient id="ev-post" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1B6B4E" />
        <stop offset="1" stopColor={INK_SOFT} />
      </linearGradient>
    </defs>
  );
}

const box = "w-full h-full";

// Home: house outline, wall charger, cable with energy flowing into a car
export function HomeArt({ className = box }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 400" className={className} fill="none" aria-hidden>
      <Defs />
      <circle cx="250" cy="200" r="190" fill="url(#ev-glow)" opacity="0.6" />
      <path d="M70 330 L70 150 L230 50 L390 150 L390 330" stroke={INK} strokeOpacity="0.15" strokeWidth="2" />
      <path d="M50 160 L230 44 L410 160" stroke={INK} strokeOpacity="0.25" strokeWidth="3" strokeLinecap="round" />
      <line x1="20" y1="332" x2="460" y2="332" stroke={INK} strokeOpacity="0.2" strokeWidth="2" />
      <g className="ev-art-float">
        <WallBox x={92} y={130} />
        <path d="M131 232 C131 300 220 320 300 300 C340 290 372 290 376 296" stroke={INK} strokeWidth="9" strokeLinecap="round" />
        <path d="M131 232 C131 300 220 320 300 300 C340 290 372 290 376 296" stroke={SIGNAL} strokeWidth="3" strokeLinecap="round" className="ev-art-flow" />
      </g>
      <Car x={196} y={250} body={INK_SOFT} glass="#BFF3DB" />
    </svg>
  );
}
