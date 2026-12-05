"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

// EV page banner in the "Pulse" style: the car and charger picture on white,
// a thin line, then the title on the left and the short text with two buttons on the right.
export default function EvPulseHero({ onExplore }: { onExplore: () => void }) {
  return (
    <section aria-labelledby="ev-hero-title" className="relative overflow-hidden bg-white text-[#171716]">
      <div className="ev-hero-in relative container-edit max-w-7xl mx-auto pt-6 md:pt-8">
        <picture className="ev-pulse-drive block">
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

        <div className="ev-hero-step border-t border-[#171716]/10 mt-2 md:mt-4 pt-8 md:pt-12 pb-14 md:pb-20 grid md:grid-cols-[1.2fr_1fr] gap-7 md:gap-16 items-center">
          <h1 id="ev-hero-title" className="font-hero font-semibold text-[2.4rem] leading-[1.08] sm:text-5xl lg:text-[3.9rem] tracking-[-0.025em]">
            <span className="italic font-medium text-[#02A868] pr-[0.05em]">Smarter</span> EV Charging
            <br className="hidden sm:block" /> For Modern Living
          </h1>
          <div>
            <p className="font-hero text-[15px] md:text-base leading-relaxed text-[#171716]/65 mb-6 md:mb-7 max-w-md">
              From choosing the right charger to getting it installed, Greenpal offers home, portable and business EV chargers, with
              installation on selected models.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="font-hero inline-flex items-center justify-center h-12 md:h-[52px] px-6 md:px-7 rounded-full border-2 border-[#02A868] text-[#017F4E] font-semibold text-[15px] hover:bg-[#02A868]/10 transition-colors"
              >
                Contact us
              </Link>
              <button
                type="button"
                onClick={onExplore}
                className="ev-shine group font-hero relative overflow-hidden inline-flex items-center gap-2 h-12 md:h-[52px] px-6 md:px-7 rounded-full bg-[#017F4E] text-white font-semibold text-[15px] shadow-lg shadow-[#017F4E]/25 hover:bg-[#016B42] hover:-translate-y-0.5 transition-all"
              >
                Explore our products
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
