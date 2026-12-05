"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeDollarSign, CalendarCheck, Check, CloudSun, CreditCard, LayoutGrid, Mail, MapPin, MousePointerClick, Plug, Ruler, Wrench, Zap } from "lucide-react";
import type { Product } from "@/lib/site/services/productService";
import { HomeArt } from "./EvArt";

const money = (n: number) => `$${n.toLocaleString("en-CA", { maximumFractionDigits: 0 })}`;

// True once the element has scrolled into view (stays true)
function useSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return setSeen(true);
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen] as const;
}

const prefersReduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Fades a block up into place the first time it scrolls into view
export function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const [ref, shown] = useSeen<HTMLDivElement>();
  return (
    <div ref={ref} style={{ transitionDelay: `${delay}ms` }} className={`ev-reveal ${shown ? "is-in" : ""} ${className}`}>
      {children}
    </div>
  );
}

// A list whose items rise in one after another when it scrolls into view
function useStagger<T extends Element>() {
  const [ref, seen] = useSeen<T>();
  return [ref, `ev-stagger ${seen ? "is-in" : ""}`] as const;
}

// Counts the number inside a value up from 0 when it scrolls into view ("From $150", "12", "CAD" stays as is)
export function CountUp({ value, className = "" }: { value: string; className?: string }) {
  const [ref, seen] = useSeen<HTMLSpanElement>();
  const m = value.match(/^(\D*)(\d[\d,]*)(.*)$/);
  const target = m ? Number(m[2].replace(/,/g, "")) : 0;
  const [n, setN] = useState<number | null>(null); // null shows the final value
  // wait at 0 until the card is seen, so the count starts in front of the visitor
  useEffect(() => {
    if (m && !seen && !prefersReduced() && target >= 2) setN(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!m || !seen || prefersReduced() || target < 2) return;
    let raf = 0;
    const start = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / 1400);
      const v = Math.round(target * (1 - Math.pow(1 - p, 3)));
      setN(p < 1 ? v : null);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen, value]);
  return (
    <span ref={ref} className={`tabular-nums ${className}`} aria-label={value}>
      <span aria-hidden>{m && n !== null ? `${m[1]}${n.toLocaleString("en-CA")}${m[3]}` : value}</span>
    </span>
  );
}

// Small label with a green dot, used above headings
export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`inline-flex items-center gap-2.5 h-8 pl-3 pr-4 rounded-full border line-rule bg-card font-body text-[11px] md:text-xs font-bold uppercase tracking-[0.2em] ${className}`}>
      <span className="h-2 w-2 rounded-full bg-[#02D683]" />
      {children}
    </p>
  );
}

// Section heading: label, big title with a green highlighted part, optional text
export function SectionHead({
  eyebrow,
  title,
  accent,
  text,
  aside,
  id,
  as: Tag = "h2",
  size = "lg",
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  text?: string;
  aside?: React.ReactNode;
  id?: string;
  as?: "h1" | "h2";
  size?: "lg" | "md";
}) {
  const big = size === "lg" ? "text-[2.3rem] md:text-5xl lg:text-[3.6rem]" : "text-3xl md:text-[2.75rem]";
  const [ref, seen] = useSeen<HTMLDivElement>();
  return (
    <div ref={ref} className={`ev-head ${seen ? "is-in" : ""} flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8 md:mb-14`}>
      <div className="max-w-3xl">
        <Eyebrow className="mb-5 md:mb-6">{eyebrow}</Eyebrow>
        <Tag id={id} className={`font-hero font-semibold tracking-[-0.025em] leading-[1.08] ${big}`}>
          {title}
          {accent && <span className="italic font-medium text-[#02A868]"> {accent}</span>}
        </Tag>
        {text && <p className="font-body text-base md:text-lg text-muted mt-4 md:mt-6 leading-relaxed max-w-2xl">{text}</p>}
      </div>
      {aside}
    </div>
  );
}

// Centred "about" heading above the figure cards: small label, green italic line, dark line, short text
export function AboutHead() {
  const [ref, seen] = useSeen<HTMLDivElement>();
  return (
    <div ref={ref} className={`ev-head ${seen ? "is-in" : ""} text-center max-w-3xl mx-auto mb-10 md:mb-14`}>
      <div className="flex flex-col items-center">
        <p className="inline-flex items-center h-8 px-4 mb-5 rounded-full border line-rule bg-card font-hero text-[11px] md:text-xs font-semibold uppercase tracking-[0.18em]">Why Greenpal</p>
        <h2 className="font-hero font-semibold text-[2rem] sm:text-4xl md:text-5xl leading-[1.15] tracking-[-0.02em]">
          <span className="block italic font-medium text-[#02A868]">Your partner in</span>
          smart, simple EV charging
        </h2>
        <p className="font-hero text-[15px] md:text-base text-muted leading-relaxed mt-4 md:mt-5 max-w-2xl">
          We do not just sell chargers. Pick the right one for your car, add installation if you want it, and our team takes it from there.
        </p>
      </div>
    </div>
  );
}

// Big-number cards under the banner. The numbers come from the products, nothing is made up.
export function StatCards({ products, loading }: { products: Product[]; loading: boolean }) {
  const offered = products.filter((p) => p.installation?.available && Number(p.installation.price) > 0);
  const fromInstall = offered.length ? Math.min(...offered.map((p) => Number(p.installation!.price))) : 0;
  const cats = new Set(products.map((p) => p.category?.trim()).filter(Boolean)).size;
  const cards = [
    { Icon: Plug, label: "EV products", value: String(products.length), note: "Chargers and accessories" },
    { Icon: Wrench, label: "Installation", value: fromInstall ? `From ${money(fromInstall)}` : "On request", note: "Added when you buy" },
    { Icon: LayoutGrid, label: "Categories", value: String(cats), note: "Home, portable and business" },
    { Icon: BadgeDollarSign, label: "Prices in", value: "CAD", note: "Secure card checkout" },
  ];
  const [ref, stagger] = useStagger<HTMLUListElement>();
  return (
    <ul ref={ref} className={`${stagger} grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5`}>
      {cards.map(({ Icon, label, value, note }) => (
        <li key={label} className="group relative overflow-hidden rounded-3xl border line-rule bg-card p-5 sm:p-7 shadow-xl shadow-black/[0.04] transition-all duration-500 hover:-translate-y-1 hover:shadow-2xl">
          <span aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#02D683]/0 blur-2xl transition-colors duration-700 group-hover:bg-[#02D683]/25" />
          <span className="h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-[#02D683]/15 text-[#02A868] flex items-center justify-center mb-5 sm:mb-7 transition-colors duration-500 group-hover:bg-[#02D683] group-hover:text-[#04231A]">
            <Icon className="h-5 w-5" />
          </span>
          <span className="block font-body text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-muted">{label}</span>
          {loading ? (
            <span className="ev-skeleton mt-2 block h-9 w-24 rounded-lg" />
          ) : (
            <CountUp value={value} className="block font-hero font-semibold text-3xl sm:text-[2.5rem] leading-none tracking-[-0.02em] mt-3" />
          )}
          <span className="block font-body text-xs sm:text-sm text-muted mt-2 sm:mt-3">{note}</span>
        </li>
      ))}
    </ul>
  );
}

// Installation help: a short black band, only about getting the charger installed
export function InstallHelp({ products, onShopInstall }: { products: Product[]; onShopInstall: () => void }) {
  const offered = products.filter((p) => p.installation?.available && Number(p.installation.price) > 0);
  const from = offered.length ? Math.min(...offered.map((p) => Number(p.installation!.price))) : 0;
  const checks = [
    { Icon: MapPin, title: "Where you park", text: "Garage, driveway or car park." },
    { Icon: Ruler, title: "Distance to the panel", text: "It sets the cable run." },
    { Icon: Zap, title: "Room on your panel", text: "Faster chargers need more power." },
    { Icon: CloudSun, title: "Indoor or outdoor", text: "Outdoor rated for rain and snow." },
  ];
  const [ref, stagger] = useStagger<HTMLUListElement>();
  return (
    <div className="relative overflow-hidden bg-[#050505] text-white">
      <div aria-hidden className="pointer-events-none absolute -right-32 -bottom-40 h-[460px] w-[460px] rounded-full bg-[#02D683]/[0.16] blur-[130px]" />
      <div aria-hidden className="pointer-events-none absolute -left-40 -top-40 h-[360px] w-[360px] rounded-full bg-[#02D683]/[0.06] blur-[120px]" />
      <div className="relative container-edit max-w-7xl mx-auto py-16 md:py-24 grid lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-16 items-center">
        <Reveal>
          <p className="inline-flex items-center gap-2.5 h-8 pl-3 pr-4 mb-6 rounded-full border border-white/15 bg-white/5 font-hero text-[11px] md:text-xs font-semibold uppercase tracking-[0.18em]">
            <span className="h-2 w-2 rounded-full bg-[#02D683]" />
            Installation help
          </p>
          <h2 className="font-hero font-semibold text-[2.3rem] md:text-5xl lg:text-[3.4rem] tracking-[-0.025em] leading-[1.08] mb-4">
            Getting your charger <span className="italic font-medium text-[#02D683]">installed.</span>
          </h2>
          <p className="font-hero text-[15px] md:text-lg text-white/60 leading-relaxed max-w-md mb-6">
            Add installation when you buy. Our team contacts you to plan the visit.
          </p>
          {offered.length > 0 && (
            <ul className="flex flex-wrap gap-2 mb-7">
              {from > 0 && (
                <li className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full border border-white/10 bg-white/[0.06] font-hero text-sm font-semibold">
                  <Check className="h-3.5 w-3.5 text-[#02D683]" strokeWidth={3} />
                  From {money(from)}
                </li>
              )}
              <li className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full border border-white/10 bg-white/[0.06] font-hero text-sm font-semibold">
                <Check className="h-3.5 w-3.5 text-[#02D683]" strokeWidth={3} />
                On {offered.length} product{offered.length === 1 ? "" : "s"}
              </li>
            </ul>
          )}
          <div className="flex flex-wrap gap-3">
            {offered.length > 0 && (
              <button
                type="button"
                onClick={onShopInstall}
                className="ev-shine group font-hero relative overflow-hidden inline-flex items-center gap-2 h-12 md:h-[52px] px-6 md:px-7 rounded-full bg-[#02D683] text-black font-semibold text-[15px] shadow-[0_0_40px_rgba(2,214,131,0.3)] hover:-translate-y-0.5 transition-all"
              >
                Shop with installation
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            )}
            <Link
              href="/contact"
              className="font-hero inline-flex items-center justify-center h-12 md:h-[52px] px-6 md:px-7 rounded-full border border-white/15 text-white font-semibold text-[15px] hover:bg-white/10 transition-colors"
            >
              Ask a question
            </Link>
          </div>
        </Reveal>

        <div>
          <p className="font-hero text-xs md:text-sm font-semibold uppercase tracking-[0.18em] text-white/45 mb-4">Check before you buy</p>
          <ul ref={ref} className={`${stagger} grid grid-cols-2 gap-3 sm:gap-4`}>
            {checks.map(({ Icon, title, text }) => (
              <li key={title} className="group rounded-2xl border border-white/10 bg-white/[0.04] p-5 md:p-6 transition-all duration-500 hover:-translate-y-1 hover:border-[#02D683]/40 hover:bg-white/[0.07]">
                <span className="h-11 w-11 rounded-xl bg-[#02D683]/15 text-[#02D683] flex items-center justify-center mb-4 transition-colors duration-500 group-hover:bg-[#02D683] group-hover:text-black">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="block font-hero font-semibold text-[15px] md:text-lg leading-snug">{title}</span>
                <span className="block font-hero text-xs md:text-sm text-white/50 mt-1.5 leading-relaxed">{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// Light "our process" band: text on the left, four step cards on the right
export function Process({ onShop }: { onShop: () => void }) {
  const steps = [
    { Icon: MousePointerClick, title: "Pick your charger", text: "Filter by speed and features, then open a product for the full details." },
    { Icon: Wrench, title: "Add installation", text: "Where it is offered, tick installation. It is added to your order." },
    { Icon: CreditCard, title: "Pay securely", text: "Pay by card through Stripe. Prices are in CAD." },
    { Icon: CalendarCheck, title: "We plan the visit", text: "Our team contacts you about delivery and the installation date." },
  ];
  // the green glow moves from card to card; it stops while the visitor points at a card
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  const [listRef, seen] = useSeen<HTMLOListElement>();
  useEffect(() => {
    if (!seen || held || prefersReduced()) return;
    const t = setInterval(() => setActive((a) => (a + 1) % steps.length), 2600);
    return () => clearInterval(t);
  }, [seen, held, steps.length]);
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#E7F6EE] via-[#F1F7F2] to-[#F6F3EC] text-[#171716]">
      <div aria-hidden className="pointer-events-none absolute -left-40 -top-40 h-[560px] w-[560px] rounded-full bg-[#02D683]/[0.14] blur-[120px]" />
      <div aria-hidden className="pointer-events-none absolute right-0 bottom-0 h-[420px] w-[420px] rounded-full bg-[#02D683]/[0.08] blur-[100px]" />
      <div aria-hidden className="ev-grid-ink pointer-events-none absolute inset-0" />
      <span aria-hidden className="ev-drift pointer-events-none select-none absolute -bottom-6 left-1/2 -translate-x-1/2 font-hero font-semibold uppercase whitespace-nowrap leading-none tracking-[-0.04em] text-[clamp(5rem,16vw,15rem)] text-[#04231A]/[0.04]">
        Process
      </span>
      <div className="relative container-edit max-w-7xl mx-auto py-20 md:py-32 grid lg:grid-cols-[1fr_1.15fr] gap-10 lg:gap-16 items-center">
        <Reveal>
          <p className="inline-flex items-center gap-2.5 h-8 pl-3 pr-4 mb-6 rounded-full border border-[#171716]/10 bg-white/80 font-hero text-[11px] md:text-xs font-semibold uppercase tracking-[0.18em]">
            <span className="h-2 w-2 rounded-full bg-[#02D683]" />
            How it works
          </p>
          <h2 id="ev-how" className="font-hero font-semibold text-[2.3rem] md:text-5xl lg:text-[3.4rem] tracking-[-0.025em] leading-[1.08] mb-5">
            <span className="italic font-medium text-[#02A868]">From cart to charging,</span> step by step.
          </h2>
          <p className="font-hero text-base md:text-lg text-[#171716]/60 leading-relaxed max-w-md mb-8">
            Buying a charger should be simple. Choose it, add installation if you want it, and we take it from there.
          </p>
          <button
            type="button"
            onClick={onShop}
            className="ev-shine group font-hero relative overflow-hidden inline-flex items-center gap-2 h-12 md:h-[52px] px-6 md:px-7 rounded-full bg-[#017F4E] text-white font-semibold text-[15px] shadow-lg shadow-[#017F4E]/25 hover:bg-[#016B42] hover:-translate-y-0.5 transition-all"
          >
            Explore the products
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </Reveal>
        <ol ref={listRef} className="grid sm:grid-cols-2 gap-3 sm:gap-5" onMouseLeave={() => setHeld(false)}>
          {steps.map(({ Icon, title, text }, i) => {
            const on = i === active;
            return (
            <li key={title} onMouseEnter={() => (setActive(i), setHeld(true))}>
              <Reveal delay={i * 110} className="h-full">
                <div
                  className={`relative h-full rounded-3xl bg-white text-[#171716] p-6 md:p-7 border border-[#171716]/[0.06] shadow-xl shadow-[#04231A]/[0.06] transition-all duration-700 hover:-translate-y-1 ${
                    on ? "ev-glow ring-2 ring-[#02D683]" : "ring-0"
                  }`}
                >
                  <div className="flex items-center justify-between mb-6">
                    <span className={`relative h-12 w-12 rounded-2xl flex items-center justify-center transition-colors duration-700 ${on ? "bg-[#02D683] text-[#04231A]" : "bg-[#04231A] text-[#02D683]"}`}>
                      {on && <span aria-hidden className="ev-ring absolute -inset-2 rounded-[20px] border-2 border-[#02D683]" />}
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className={`font-display font-extrabold text-sm tabular-nums transition-colors duration-700 ${on ? "text-[#02A868]" : "text-[#171716]/30"}`}>0{i + 1}</span>
                  </div>
                  <h3 className="font-hero font-semibold text-base md:text-lg uppercase tracking-tight mb-2">{title}</h3>
                  <p className="font-body text-sm md:text-[15px] text-[#171716]/60 leading-relaxed">{text}</p>
                </div>
              </Reveal>
            </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

// Closing call to action, in the same light style as the banners
export function CtaBand() {
  return (
    <div className="ev-light-panel relative overflow-hidden rounded-[32px] md:rounded-[40px] border border-[#171716]/10 text-[#171716] px-7 py-12 md:px-16 md:py-20">
      <div aria-hidden className="ev-grid-ink pointer-events-none absolute inset-0" />
      <div className="relative grid md:grid-cols-[1.3fr_1fr] gap-8 md:gap-12 items-center">
        <div>
          <p className="inline-flex items-center gap-2.5 h-8 pl-3 pr-4 mb-6 rounded-full border border-[#171716]/10 bg-white/70 font-body text-[11px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#04231A]">
            <span className="h-2 w-2 rounded-full bg-[#02D683]" />
            Need help choosing?
          </p>
          <h2 className="font-hero font-semibold text-[2.3rem] md:text-5xl lg:text-[3.4rem] tracking-[-0.025em] leading-[1.08] mb-5">
            Not sure which charger <span className="italic font-medium text-[#02A868]">fits your car?</span>
          </h2>
          <p className="font-body text-base md:text-lg text-[#171716]/65 leading-relaxed max-w-xl mb-8">
            Tell us about your car and where you park. We will recommend the right charger and installation for you.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/contact"
              className="group inline-flex items-center gap-3 h-14 md:h-16 pl-7 pr-2 rounded-full bg-[#04231A] text-[#F6F3EC] font-display font-bold text-[15px] md:text-base shadow-xl shadow-[#04231A]/20 hover:-translate-y-0.5 transition-all"
            >
              Talk to an expert
              <span className="h-10 w-10 md:h-12 md:w-12 rounded-full bg-[#02D683] text-[#04231A] flex items-center justify-center transition-transform group-hover:translate-x-0.5">
                <ArrowRight className="h-4 w-4 md:h-5 md:w-5" />
              </span>
            </Link>
            <a
              href="mailto:Info@TheGreenpal.ca"
              className="inline-flex items-center justify-center gap-2 h-14 md:h-16 px-7 rounded-full border border-[#171716]/15 bg-white/50 font-display font-bold text-[15px] md:text-base hover:bg-white transition-colors"
            >
              <Mail className="h-4 w-4" />
              Email us
            </a>
          </div>
        </div>
        <div className="relative h-56 md:h-[380px]">
          <HomeArt />
        </div>
      </div>
    </div>
  );
}
