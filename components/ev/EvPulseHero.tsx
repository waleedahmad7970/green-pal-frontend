"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ArrowRight } from "lucide-react";

// EV page banner: the car and charger picture on white, a thin line, then the title on the left
// and the short text with two buttons on the right. Intro animation works like the home page hero.
export default function EvPulseHero({ onExplore }: { onExplore: () => void }) {
  const rootRef = useRef<HTMLElement>(null);
  const picRef = useRef<HTMLPictureElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const sideRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      gsap.set([picRef.current, sideRef.current], { autoAlpha: 1 });
      return;
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      tl.fromTo(picRef.current, { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 1.3, ease: "expo.out" })
        .fromTo(
          titleRef.current?.querySelectorAll(".reveal-line") || [],
          { yPercent: 115, rotate: 2 },
          { yPercent: 0, rotate: 0, duration: 1.2, stagger: 0.1 },
          "-=1",
        )
        .fromTo(sideRef.current, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.7 }, "-=0.6");
    }, rootRef);
    return () => {
      try {
        ctx.revert();
      } catch {}
    };
  }, []);

  return (
    <section ref={rootRef} aria-labelledby="ev-hero-title" className="relative overflow-hidden bg-white text-[#171716]">
      <div className="relative container-edit max-w-7xl mx-auto pt-6 md:pt-8">
        <picture ref={picRef} className="block invisible">
          <source media="(min-width: 768px)" srcSet="/ev/hero-desktop.webp" width={1376} height={495} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/ev/hero-mobile.webp"
            width={768}
            height={415}
            alt="A white electric car charging from a Greenpal Pulse EV charger"
            fetchPriority="high"
            className="w-full h-auto select-none"
            draggable={false}
          />
        </picture>

        <div className="border-t border-[#171716]/10 mt-2 md:mt-4 pt-8 md:pt-12 pb-14 md:pb-20 grid md:grid-cols-[1.2fr_1fr] gap-7 md:gap-16 items-center">
          <h1 ref={titleRef} id="ev-hero-title" className="font-display font-extrabold text-5xl md:text-[3.4rem] xl:text-6xl tracking-tight leading-[1.02]">
            <span className="block overflow-hidden">
              <span className="reveal-line block">
                <span className="text-[#02A868]">Smarter</span> EV Charging
              </span>
            </span>
            <span className="block overflow-hidden">
              <span className="reveal-line block">For Modern Living</span>
            </span>
          </h1>
          <div ref={sideRef} className="invisible">
            <p className="font-body text-lg md:text-xl leading-relaxed text-[#171716]/65 mb-6 md:mb-7 max-w-md">
              From choosing the right charger to getting it installed, Greenpal offers home, portable and business EV chargers, with
              installation on selected models.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center px-8 py-3.5 rounded-full border-2 border-[#02A868] text-[#017F4E] font-body font-bold text-base transition-transform duration-300 hover:scale-105"
              >
                Contact us
              </Link>
              <button
                type="button"
                onClick={onExplore}
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-signal text-ink font-body font-bold text-base shadow-[0_10px_20px_rgba(2,214,131,0.15)] transition-transform duration-300 hover:scale-105"
              >
                Explore our products
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
