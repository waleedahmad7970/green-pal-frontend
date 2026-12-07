"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, BadgeDollarSign, CalendarCheck, Check, CloudSun, CreditCard, LayoutGrid, Mail, MapPin, MousePointerClick, Plug, Ruler, Wrench, Zap } from "lucide-react";
import type { Product } from "@/lib/site/services/productService";
import { HomeArt } from "./EvArt";
import { useGsapReveal } from "./useGsapReveal";

const money = (n: number) => `$${n.toLocaleString("en-CA", { maximumFractionDigits: 0 })}`;

// Same type scale as the home page sections
const H2 = "font-display font-extrabold text-4xl sm:text-5xl md:text-6xl tracking-tight leading-[1.04]";
const LEAD = "font-body text-lg md:text-xl leading-relaxed";
const BTN = "group inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full font-body font-bold text-base transition-transform duration-300 hover:scale-105";

// Small label with a green dot, used above headings
export function Eyebrow({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={`inline-flex items-center gap-2.5 h-8 pl-3 pr-4 rounded-full border line-rule bg-card font-body text-[11px] md:text-xs font-bold uppercase tracking-[0.2em] ${className}`}>
      <span className="h-2 w-2 rounded-full bg-signal" />
      {children}
    </p>
  );
}

// Section heading: label, big title with a green part, optional text
export function SectionHead({
  eyebrow,
  title,
  accent,
  text,
  id,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  text?: string;
  id?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useGsapReveal(ref);
  return (
    <div ref={ref} className="mb-8 md:mb-14">
      <div className="gsap-head max-w-3xl">
        <Eyebrow className="mb-5 md:mb-6">{eyebrow}</Eyebrow>
        <h2 id={id} className={H2}>
          {title}
          {accent && <span className="text-signal"> {accent}</span>}
        </h2>
        {text && <p className={`${LEAD} text-muted mt-4 md:mt-6 max-w-2xl`}>{text}</p>}
      </div>
    </div>
  );
}

// Centred "about" heading above the figure cards
export function AboutHead() {
  const ref = useRef<HTMLDivElement>(null);
  useGsapReveal(ref);
  return (
    <div ref={ref} className="text-center max-w-3xl mx-auto mb-10 md:mb-14">
      <div className="gsap-head flex flex-col items-center">
        <Eyebrow className="mb-5">Why Greenpal</Eyebrow>
        <h2 className={H2}>
          Your partner in <span className="text-signal">smart, simple</span> EV charging
        </h2>
        <p className={`${LEAD} text-muted mt-4 md:mt-6 max-w-2xl`}>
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
  const ref = useRef<HTMLUListElement>(null);
  useGsapReveal(ref);
  return (
    <ul ref={ref} className="gsap-cards grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
      {cards.map(({ Icon, label, value, note }) => (
        <li key={label} className="group relative overflow-hidden rounded-2xl border line-rule bg-card p-5 sm:p-7 transition-colors duration-300 hover:border-signal/60">
          <span className="h-11 w-11 sm:h-12 sm:w-12 rounded-full bg-signal/15 text-[#02A868] flex items-center justify-center mb-5 sm:mb-7 transition-colors duration-300 group-hover:bg-signal group-hover:text-ink">
            <Icon className="h-5 w-5" />
          </span>
          <span className="block font-body text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-muted">{label}</span>
          {loading ? (
            <span className="ev-skeleton mt-2 block h-9 w-24 rounded-lg" />
          ) : (
            <span className="block font-display font-extrabold text-3xl sm:text-5xl leading-none tracking-tight mt-3 tabular-nums">{value}</span>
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
  const ref = useRef<HTMLDivElement>(null);
  useGsapReveal(ref);
  return (
    <div ref={ref} className="relative overflow-hidden bg-[#050505] text-white">
      <div className="relative container-edit max-w-7xl mx-auto py-16 md:py-24 grid lg:grid-cols-[1fr_1.1fr] gap-10 lg:gap-16 items-center">
        <div className="gsap-head">
          <p className="inline-flex items-center gap-2.5 h-8 pl-3 pr-4 mb-6 rounded-full border border-white/15 bg-white/5 font-body text-[11px] md:text-xs font-bold uppercase tracking-[0.2em]">
            <span className="h-2 w-2 rounded-full bg-signal" />
            Installation help
          </p>
          <h2 className={`${H2} mb-4`}>
            Getting your charger <span className="text-signal">installed.</span>
          </h2>
          <p className={`${LEAD} text-white/60 max-w-md mb-6`}>Add installation when you buy. Our team contacts you to plan the visit.</p>
          <div>
            {offered.length > 0 && (
              <ul className="flex flex-wrap gap-2 mb-7">
                {from > 0 && (
                  <li className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full border border-white/10 bg-white/[0.06] font-body text-sm font-bold">
                    <Check className="h-3.5 w-3.5 text-signal" strokeWidth={3} />
                    From {money(from)}
                  </li>
                )}
                <li className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full border border-white/10 bg-white/[0.06] font-body text-sm font-bold">
                  <Check className="h-3.5 w-3.5 text-signal" strokeWidth={3} />
                  On {offered.length} product{offered.length === 1 ? "" : "s"}
                </li>
              </ul>
            )}
            <div className="flex flex-wrap gap-3">
              {offered.length > 0 && (
                <button type="button" onClick={onShopInstall} className={`${BTN} bg-signal text-ink shadow-[0_10px_20px_rgba(2,214,131,0.15)]`}>
                  Shop with installation
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
              <Link href="/contact" className={`${BTN} border border-white/20 text-white hover:bg-white/10`}>
                Ask a question
              </Link>
            </div>
          </div>
        </div>

        <div>
          <p className="font-body text-xs md:text-sm font-bold uppercase tracking-[0.18em] text-white/45 mb-4">Check before you buy</p>
          <ul className="gsap-cards grid grid-cols-2 gap-3 sm:gap-4">
            {checks.map(({ Icon, title, text }) => (
              <li key={title} className="group rounded-2xl border border-white/10 bg-white/[0.04] p-5 md:p-6 transition-colors duration-300 hover:border-signal/40 hover:bg-white/[0.07]">
                <span className="h-11 w-11 rounded-xl bg-signal/15 text-signal flex items-center justify-center mb-4 transition-colors duration-300 group-hover:bg-signal group-hover:text-ink">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="block font-display font-extrabold text-base md:text-xl tracking-tight leading-snug">{title}</span>
                <span className="block font-body text-xs md:text-sm text-white/50 mt-1.5 leading-relaxed">{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

// Light "how it works" band: text on the left, four step cards on the right
export function Process({ onShop }: { onShop: () => void }) {
  const steps = [
    { Icon: MousePointerClick, title: "Pick your charger", text: "Filter by speed and features, then open a product for the full details." },
    { Icon: Wrench, title: "Add installation", text: "Where it is offered, tick installation. It is added to your order." },
    { Icon: CreditCard, title: "Pay securely", text: "Pay by card through Stripe. Prices are in CAD." },
    { Icon: CalendarCheck, title: "We plan the visit", text: "Our team contacts you about delivery and the installation date." },
  ];
  const ref = useRef<HTMLDivElement>(null);
  useGsapReveal(ref);
  return (
    <div ref={ref} className="relative overflow-hidden bg-gradient-to-br from-[#E7F6EE] via-[#F1F7F2] to-[#F6F3EC] text-[#171716]">
      <div aria-hidden className="ev-grid-ink pointer-events-none absolute inset-0 hidden md:block" />
      <div className="relative container-edit max-w-7xl mx-auto py-20 md:py-32 grid lg:grid-cols-[1fr_1.15fr] gap-10 lg:gap-16 items-center">
        <div className="gsap-head">
          <p className="inline-flex items-center gap-2.5 h-8 pl-3 pr-4 mb-6 rounded-full border border-[#171716]/10 bg-white/80 font-body text-[11px] md:text-xs font-bold uppercase tracking-[0.2em]">
            <span className="h-2 w-2 rounded-full bg-signal" />
            How it works
          </p>
          <h2 id="ev-how" className={`${H2} mb-5`}>
            <span className="text-[#02A868]">From cart to charging,</span> step by step.
          </h2>
          <p className={`${LEAD} text-[#171716]/60 max-w-md mb-8`}>
            Buying a charger should be simple. Choose it, add installation if you want it, and we take it from there.
          </p>
          <div>
            <button type="button" onClick={onShop} className={`${BTN} bg-signal text-ink shadow-[0_10px_20px_rgba(2,214,131,0.15)]`}>
              Explore the products
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
        <ol className="gsap-cards grid sm:grid-cols-2 gap-3 sm:gap-5">
          {steps.map(({ Icon, title, text }, i) => (
            <li
              key={title}
              className="group relative h-full rounded-2xl bg-white text-[#171716] p-6 md:p-7 border border-[#171716]/[0.06] transition-colors duration-300 hover:border-signal/60"
            >
              <div className="flex items-center justify-between mb-6">
                <span className="h-12 w-12 rounded-2xl flex items-center justify-center bg-[#04231A] text-signal transition-colors duration-300 group-hover:bg-signal group-hover:text-[#04231A]">
                  <Icon className="h-5 w-5" />
                </span>
                <span className="font-display font-extrabold text-3xl md:text-4xl leading-none text-signal tabular-nums">0{i + 1}</span>
              </div>
              <h3 className="font-display font-extrabold text-lg md:text-2xl tracking-tight mb-2">{title}</h3>
              <p className="font-body text-sm md:text-base text-[#171716]/60 leading-relaxed">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

// Closing call to action, in the same light style as the banners
export function CtaBand() {
  const ref = useRef<HTMLDivElement>(null);
  useGsapReveal(ref);
  return (
    <div ref={ref} className="ev-light-panel relative overflow-hidden rounded-[32px] md:rounded-[40px] border border-[#171716]/10 text-[#171716] px-7 py-12 md:px-16 md:py-20">
      <div aria-hidden className="ev-grid-ink pointer-events-none absolute inset-0 hidden md:block" />
      <div className="relative grid md:grid-cols-[1.3fr_1fr] gap-8 md:gap-12 items-center">
        <div className="gsap-head">
          <p className="inline-flex items-center gap-2.5 h-8 pl-3 pr-4 mb-6 rounded-full border border-[#171716]/10 bg-white/70 font-body text-[11px] md:text-xs font-bold uppercase tracking-[0.2em] text-[#04231A]">
            <span className="h-2 w-2 rounded-full bg-signal" />
            Need help choosing?
          </p>
          <h2 className={`${H2} mb-5`}>
            Not sure which charger <span className="text-[#02A868]">fits your car?</span>
          </h2>
          <p className={`${LEAD} text-[#171716]/65 max-w-xl mb-8`}>
            Tell us about your car and where you park. We will recommend the right charger and installation for you.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className={`${BTN} bg-[#04231A] text-[#F6F3EC]`}>
              Talk to an expert
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a href="mailto:Info@TheGreenpal.ca" className={`${BTN} border border-[#171716]/15 bg-white/50 hover:bg-white`}>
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
