import type { Metadata } from "next";
import Hero from "@/components/Hero";
import PortalTransition from "@/components/PortalTransition";
import Elegance from "@/components/Elegance";
import Services from "@/components/Services";
import MarqueeTicker from "@/components/MarqueeTicker";
import Team from "@/components/Team";
import ClosingCTA from "@/components/ClosingCTA";
import ChargingStations from "@/components/Chargingstations";
import HowItWorks from "@/components/HowItWorks";
import CTA from "@/components/CTA";
import WhyGreenpal from "@/components/WhyGreenpal";
import FAQAndCTA from "@/components/FAQAndCTA";
import ForVenues from "@/components/ForVenues";
import GreenpalNetwork from "@/components/GreenpalNetwork";
import DeployedLocations from "@/components/DeployedLocationsSection";
import ChristmasSnow from "@/components/christmas/ChristmasSnow";
import ChristmasHero from "@/components/christmas/ChristmasHero";
import ChristmasOffer from "@/components/christmas/ChristmasOffer";
import { showChristmas } from "@/lib/site/features";

export const metadata: Metadata = {
  // 'absolute' bypasses the root template so title doesn't become "... | Greenpal | Greenpal"
  title: {
    absolute: "Greenpal | Portable Power Bank Rental & Shared Charging",
  },
  description:
    "Stay charged on the go with Greenpal portable power bank rentals. Discover shared charging for customers, venue partnerships and Greenpal business blueprints.",
  alternates: {
    canonical: "https://thegreenpal.ca",
  },
  openGraph: {
    title: "Greenpal – Shared Power. Anytime. Anywhere.",
    description:
      "Portable charging made simple. Rent power on the go, or host a Greenpal station.",
    type: "website",
    url: "https://thegreenpal.ca",
    siteName: "Greenpal Canada",
    images: [
      {
        url: "https://thegreenpal.ca/og-image.png",
        width: 1200,
        height: 630,
        alt: "Greenpal – Portable Power Bank Rental & Shared Charging",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Greenpal | Portable Power Bank Rental & Shared Charging",
    description:
      "Stay charged on the go with Greenpal portable power bank rentals.",
    images: ["https://thegreenpal.ca/og-image.png"],
  },
};

// Rebuild the home page every 10 minutes, so the Christmas content goes away on its own when the offer ends
export const revalidate = 600;

export default function Home() {
  const christmas = showChristmas();
  return (
    <>
      {christmas && <ChristmasSnow />}
      {christmas ? <ChristmasHero /> : <Hero />}
      {christmas && <ChristmasOffer />}
      <HowItWorks />
      <DeployedLocations />
      <MarqueeTicker />
      {/* <PortalTransition /> */}
      <ChargingStations />
      <WhyGreenpal />

      <GreenpalNetwork />
      <CTA />
      {/* <Elegance /> */}
      {/* <Services /> */}
      <ForVenues />
      {/* <Team /> */}
      <FAQAndCTA />
      <ClosingCTA />
    </>
  );
}
