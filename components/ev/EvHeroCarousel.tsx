"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowRight, ChevronLeft, ChevronRight, Clock, CreditCard, Zap } from "lucide-react";

// EV page banner: three dark slides (wallbox, the range, home charging).
// Text is real page text in the home page fonts; the pictures are the product parts of the designs.
// Slide changes use GSAP like the home page hero: the picture glides in, the title lines rise up.

const INTERVAL = 6500; // ms each slide stays

const H = "font-display font-extrabold tracking-tight leading-[1.02] text-[2.6rem] sm:text-6xl lg:text-[4.4vw] 2xl:text-[5.2rem]";
const LEAD = "font-body text-base md:text-xl leading-relaxed text-white/70";
const BTN = "inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-signal text-ink font-body font-bold text-base shadow-[0_10px_20px_rgba(2,214,131,0.15)] transition-transform duration-300 hover:scale-105";

function Line({ children }: { children: React.ReactNode }) {
  return (
    <span className="block overflow-hidden pb-[0.06em]">
      <span className="reveal-line block">{children}</span>
    </span>
  );
}

export default function EvHeroCarousel({ onExplore }: { onExplore: () => void }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const prev = useRef<number | null>(null);
  const count = 3;

  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), []);

  // Slide change animation
  useEffect(() => {
    const slides = slideRefs.current;
    const incoming = slides[index];
    if (!incoming) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const outgoing = prev.current !== null && prev.current !== index ? slides[prev.current] : null;
    prev.current = index;

    if (reduce) {
      slides.forEach((s) => s && gsap.set(s, { autoAlpha: s === incoming ? 1 : 0 }));
      gsap.set(incoming.querySelectorAll(".slide-pic"), { autoAlpha: 1 });
      return;
    }
    const q = gsap.utils.selector(incoming);
    const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
    if (outgoing) tl.to(outgoing, { autoAlpha: 0, duration: 0.5, ease: "power2.out" }, 0);
    tl.set(incoming, { autoAlpha: 1 }, 0)
      .fromTo(q(".slide-pic"), { autoAlpha: 0, x: 60, scale: 1.03 }, { autoAlpha: 1, x: 0, scale: 1, duration: 1.3, ease: "expo.out" }, 0.1)
      .fromTo(q(".reveal-line"), { yPercent: 115, rotate: 2 }, { yPercent: 0, rotate: 0, duration: 1.1, stagger: 0.1 }, 0.15)
      .fromTo(q(".slide-fade"), { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.08 }, 0.5);
    return () => {
      tl.progress(1).kill();
    };
  }, [index]);

  // Auto play: stops while hovered, while the tab is hidden and while the banner is off screen
  const [onScreen, setOnScreen] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  useEffect(() => {
    const el = rootRef.current;
    const io = el ? new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting)) : null;
    if (el && io) io.observe(el);
    const onVis = () => setTabVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);
  const playing = !paused && onScreen && tabVisible;
  useEffect(() => {
    if (!playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = window.setTimeout(() => go(index + 1), INTERVAL);
    return () => window.clearTimeout(t);
  }, [playing, index, go]);

  // Swipe on phones
  const touchX = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => (touchX.current = e.touches[0].clientX);
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    touchX.current = null;
    if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
  };

  const slide = (i: number) => ({
    ref: (el: HTMLDivElement | null) => {
      slideRefs.current[i] = el;
    },
    role: "group",
    "aria-roledescription": "slide",
    "aria-label": `${i + 1} of ${count}`,
    "aria-hidden": i !== index,
    // hidden slides cannot be tabbed into
    ...(i !== index ? { inert: "" } : {}),
    // only the first slide shows before the script runs
    className: `col-start-1 row-start-1 relative ${i === 0 ? "" : "invisible"}`,
  });

  return (
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label="Greenpal EV chargers"
      className="relative overflow-hidden bg-[#0b100e] text-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      <div className="grid">
        {/* 1. Wallbox */}
        <div {...(slide(0) as any)}>
          <div className="relative h-full flex flex-col lg:block pb-16 lg:pb-0 bg-[#0a1410] lg:bg-gradient-to-r lg:from-[#070d0b] lg:via-[#0b1713] lg:to-[#13221b] lg:h-[min(calc(100vh_-_5rem),56.25vw)] lg:min-h-[560px]">
            <div className="slide-pic invisible order-last lg:absolute lg:inset-y-0 lg:right-0 lg:h-full"><div className="relative w-fit mx-auto lg:h-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/ev/slides/slide-wallbox.webp" width={740} height={900} alt="Greenpal wallbox EV charger" fetchPriority="high" className="block h-[230px] sm:h-[320px] lg:h-full w-auto" draggable={false} /><span aria-hidden className="lg:hidden absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-[#0a1410] to-transparent" /><span aria-hidden className="lg:hidden absolute inset-x-0 top-0 h-1/4 bg-gradient-to-b from-[#0a1410] to-transparent" /></div>
            </div>
            <div className="relative container-edit max-w-[1600px] mx-auto pt-12 pb-6 lg:py-0 lg:h-full flex flex-col justify-center">
              <div className="max-w-[620px]">
                <h1 className={H}>
                  <Line>Charge smarter.</Line>
                  <Line>
                    <span className="text-signal">Live greener.</span>
                  </Line>
                </h1>
                <p className={`slide-fade ${LEAD} mt-6 md:mt-8 max-w-lg`}>GreenPal EV chargers for your driveway, your garage and everywhere in between.</p>
                <ul className="slide-fade flex flex-wrap gap-2.5 mt-6 md:mt-8">
                  {[
                    { Icon: Clock, t: "Off-peak scheduling" },
                    { Icon: Zap, t: "Adjustable current" },
                    { Icon: CreditCard, t: "RFID card access" },
                  ].map(({ Icon, t }) => (
                    <li key={t} className="inline-flex items-center gap-2 h-10 px-4 rounded-full border border-white/15 bg-white/[0.04] font-body text-sm">
                      <Icon className="h-4 w-4 text-signal" />
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="slide-fade flex flex-wrap items-center gap-x-6 gap-y-3 mt-8 md:mt-10">
                  <button type="button" onClick={onExplore} className={BTN}>
                    Explore our chargers
                  </button>
                  <button type="button" onClick={onExplore} className="group inline-flex items-center gap-1.5 font-body font-bold text-base text-white hover:text-signal transition-colors">
                    Compare models
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. The range: wallbox and portable */}
        <div {...(slide(1) as any)}>
          <div className="relative h-full bg-[radial-gradient(ellipse_at_50%_60%,#3b4a43_0%,#222826_55%,#141615_100%)] lg:h-[min(calc(100vh_-_5rem),56.25vw)] lg:min-h-[560px] flex flex-col justify-center">
            <div className="container-edit max-w-[1600px] mx-auto pt-12 lg:pt-0 text-center">
              <h2 className="font-display font-extrabold tracking-tight leading-[1.04] text-[2.3rem] sm:text-5xl lg:text-[3.6vw] 2xl:text-[4.2rem]">
                <Line>
                  One brand. <span className="text-signal">Every way to charge.</span>
                </Line>
              </h2>
              <p className={`slide-fade ${LEAD} mt-4 max-w-2xl mx-auto`}>A wallbox for home and a portable charger for the road, both built by GreenPal.</p>
            </div>
            <div className="slide-pic invisible container-edit max-w-[1200px] mx-auto w-full mt-6 lg:mt-8">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/ev/slides/slide-range.webp" width={1110} height={490} alt="Greenpal Wallbox and Greenpal Portable EV chargers" loading="lazy" className="w-full h-auto lg:max-h-[42vh] lg:w-auto lg:mx-auto" draggable={false} />
            </div>
            <div className="slide-fade container-edit max-w-[1200px] mx-auto w-full grid grid-cols-2 gap-4 text-center pb-16 lg:pb-0 mt-4">
              <div>
                <p className="font-display font-extrabold text-base md:text-xl">GreenPal Wallbox</p>
                <p className="font-body text-xs md:text-sm text-white/60 mt-1">Fixed home installation with RFID access</p>
              </div>
              <div>
                <p className="font-display font-extrabold text-base md:text-xl">GreenPal Portable</p>
                <p className="font-body text-xs md:text-sm text-white/60 mt-1">Plug in wherever you park</p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. Home charging */}
        <div {...(slide(2) as any)}>
          <div className="relative h-full flex flex-col lg:block pb-16 lg:pb-0 bg-[#121313] lg:bg-gradient-to-r lg:from-[#0c0d0d] lg:via-[#141515] lg:to-[#1b1b1b] lg:h-[min(calc(100vh_-_5rem),56.25vw)] lg:min-h-[560px]">
            <div className="slide-pic invisible order-last lg:absolute lg:inset-y-0 lg:right-0 lg:h-full relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/ev/slides/slide-home.webp" width={980} height={900} alt="A Greenpal home charger plugged into an electric car" loading="lazy" className="block w-full h-[240px] sm:h-[320px] object-cover object-[25%_65%] lg:object-[unset] lg:h-full lg:w-auto" draggable={false} /><span aria-hidden className="lg:hidden absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-[#121313] to-transparent" />
            </div>
            <div className="relative container-edit max-w-[1600px] mx-auto pt-12 pb-6 lg:py-0 lg:h-full flex flex-col justify-center">
              <div className="max-w-[560px]">
                <p className="slide-fade font-body text-xs md:text-sm font-bold uppercase tracking-[0.25em] text-signal mb-4 md:mb-5">Home EV charging</p>
                <h2 className={H}>
                  <Line>Plug in tonight.</Line>
                  <Line>
                    <span className="text-signal">Wake up ready.</span>
                  </Line>
                </h2>
                <p className={`slide-fade ${LEAD} mt-6 max-w-md`}>GreenPal home chargers top up your EV while you sleep, safely, quietly and on your schedule.</p>
                <ul className="slide-fade mt-6 space-y-3">
                  {[
                    { Icon: Clock, t: "Schedule charging for off-peak hours" },
                    { Icon: Zap, t: "Adjust the current to suit your home" },
                    { Icon: CreditCard, t: "Secure RFID access, only your card" },
                  ].map(({ Icon, t }) => (
                    <li key={t} className="flex items-center gap-3 font-body text-sm md:text-base">
                      <span className="h-8 w-8 rounded-full border border-signal/30 bg-signal/10 flex items-center justify-center shrink-0">
                        <Icon className="h-4 w-4 text-signal" />
                      </span>
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="slide-fade mt-8 md:mt-10">
                  <button type="button" onClick={onExplore} className={BTN}>
                    Explore our chargers
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls: dots with a filling bar on the current one, and arrows */}
      <div className="absolute bottom-4 lg:bottom-8 inset-x-0 z-10">
        <div className="container-edit max-w-[1600px] mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {[0, 1, 2].map((i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === index}
                className={`relative h-1.5 rounded-full overflow-hidden transition-[width,background-color] duration-500 ${i === index ? "w-12 bg-white/25" : "w-6 bg-white/25 hover:bg-white/50"}`}
              >
                {i === index && (
                  <span
                    key={`${index}-${playing}`}
                    className="ev-dot-fill absolute inset-y-0 left-0 bg-signal"
                    style={{ animationDuration: `${INTERVAL}ms`, animationPlayState: playing ? "running" : "paused" }}
                  />
                )}
              </button>
            ))}
          </div>
          <div className="hidden sm:flex items-center gap-2">
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide" className="h-11 w-11 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors">
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Next slide" className="h-11 w-11 rounded-full border border-white/20 flex items-center justify-center hover:bg-white/10 transition-colors">
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
