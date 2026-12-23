import Image from "next/image";
import Link from "next/link";
import { CalendarDays, PieChart, Snowflake, Zap } from "lucide-react";
import offerImage from "@/public/promo/christmas-pulse8-offer.jpg";
import offerBackground from "@/public/promo/christmas-offer-bg.jpg";
import styles from "./ChristmasOffer.module.css";

/** Where the "Claim this offer" button goes. */
export const OFFER_LINK = `/products/${encodeURIComponent("Pulse 8 Duo")}`;

const GOLD = "#febc20";

/** Christmas offer: 2 Pulse 8 stations for CAD $1,600. Sits under the home hero. */
export default function ChristmasOffer() {
  return (
    <section
      aria-labelledby="christmas-offer-title"
      className="relative overflow-hidden text-white bg-[#bb071c]"
    >
      {/* Wide screens (1680px+): the whole banner is the background, so every colour matches.
          The section keeps the banner's shape (1493 x 640), so the stations and the T-shirt tag are never cut off. */}
      <Image
        src={offerBackground}
        alt=""
        fill
        sizes="100vw"
        className="hidden min-[1680px]:block object-cover object-right"
      />

      {/* Narrower screens: a couple of snowflakes, like the banner */}
      <Snowflake
        aria-hidden="true"
        className="min-[1680px]:hidden absolute left-[4%] top-[6%] h-10 w-10 opacity-80"
        style={{ color: GOLD }}
        strokeWidth={1.5}
      />
      <Snowflake
        aria-hidden="true"
        className="min-[1680px]:hidden absolute right-[5%] top-[30%] h-8 w-8 opacity-80"
        style={{ color: GOLD }}
        strokeWidth={1.5}
      />

      <div className="container-edit relative grid items-center gap-6 min-[1680px]:grid-cols-2 min-[1680px]:content-center py-10 sm:py-14 min-[1680px]:py-0 min-[1680px]:min-h-[calc(100vw*640/1493)]">
        {/* text */}
        <div className="relative z-10 min-[1680px]:pl-16 min-[1680px]:pt-12 text-center min-[1680px]:text-left">
          <h2
            id="christmas-offer-title"
            className="font-display font-extrabold leading-[0.95] tracking-[-0.01em]"
          >
            <span className="inline-flex items-start gap-2 text-[clamp(1.9rem,5vw,4.2rem)]">
              <span>
                DOUBLE THE
                <br />
                POWER!
              </span>
            </span>
          </h2>
          <p className="mt-2 sm:mt-3 font-display font-bold text-lg sm:text-xl md:text-3xl">
            Get 2 Pulse 8 Stations
          </p>

          <p className="mt-4 sm:mt-5 font-display font-bold text-base sm:text-xl md:text-2xl text-white/75 line-through decoration-[#febc20] decoration-2">
            CAD $2,000
          </p>
          <p
            className="font-display font-extrabold text-[clamp(2.2rem,6vw,4.6rem)] leading-none"
            style={{ color: GOLD }}
          >
            CAD $1,600
          </p>
          <p className="mt-3 sm:mt-4 inline-block rounded-full border-2 border-white px-5 py-1.5 sm:px-6 sm:py-2 font-display font-bold text-base sm:text-lg md:text-2xl">
            You Save <span style={{ color: GOLD }}>CAD $400!</span>
          </p>

          <div className="mt-5 sm:mt-7 flex flex-col sm:flex-row sm:items-center justify-center min-[1680px]:justify-start gap-3 sm:gap-6 font-body text-xs sm:text-sm md:text-base text-left">
            <div className="flex items-center gap-3 mx-auto sm:mx-0">
              <CalendarDays
                aria-hidden="true"
                className="h-6 w-6 sm:h-9 sm:w-9 shrink-0"
                style={{ color: GOLD }}
              />
              <p>
                <strong className="font-bold">Special Offer:</strong>{" "}
                <br className="hidden sm:inline" />
                <span className="whitespace-nowrap">
                  Ends December 31, 2026
                </span>
              </p>
            </div>
            <span
              aria-hidden="true"
              className="hidden sm:block h-12 w-px bg-white/40"
            />
            <div className="flex items-center gap-3 mx-auto sm:mx-0">
              <PieChart
                aria-hidden="true"
                className="h-6 w-6 sm:h-9 sm:w-9 shrink-0"
                style={{ color: GOLD }}
              />
              <p>
                <span className="whitespace-nowrap">85% Customer Share</span>
                <br />
                <span className="whitespace-nowrap">15% GreenPal Share</span>
              </p>
            </div>
          </div>

          <p className="mt-5 sm:mt-6 font-display font-semibold text-base sm:text-lg md:text-xl">
            More Power. More Savings. Better Value!
          </p>
          <span
            aria-hidden="true"
            className="mx-auto min-[1680px]:mx-0 mt-1 block h-[3px] w-48 rounded-full bg-gradient-to-r from-transparent via-[#febc20] to-transparent"
          />

        </div>

        {/* narrower screens: the stations picture under the text */}
        <div className="min-[1680px]:hidden relative mx-auto w-full max-w-xl">
          <Image
            src={offerImage}
            alt="Two Greenpal Pulse 8 charging stations with a free Greenpal T-shirt"
            sizes="(min-width: 640px) 576px, 100vw"
            className={`${styles.picture} w-full h-auto`}
          />
        </div>

        {/* button: under the picture on smaller screens, under the text on wide screens */}
        <div className="relative z-10 text-center min-[1680px]:text-left min-[1680px]:col-start-1 min-[1680px]:row-start-2 min-[1680px]:pl-16 min-[1680px]:pb-12">
          <Link
            href={OFFER_LINK}
            className="inline-flex items-center justify-center gap-2 rounded-full px-8 py-3.5 font-body font-bold text-base text-[#5a0010] transition-transform duration-300 hover:scale-105 shadow-[0_10px_24px_rgba(0,0,0,0.25)]"
            style={{ background: GOLD }}
          >
            Claim this offer →
          </Link>
        </div>
      </div>
    </section>
  );
}
