import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "EV Charging Products",
  description:
    "Browse Greenpal EV chargers and accessories. Filter by charger type, charging speed and installation, then buy online or send an inquiry.",
  alternates: {
    canonical: "https://thegreenpal.ca/ev-products",
  },
};

export default function EvProductsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
