import type { Metadata } from "next";
import NotFoundContent from "@/components/NotFoundContent";

// A page inside the site that doesn't exist (e.g. a product that was removed): the site's header and footer stay
export const metadata: Metadata = { title: "Page not found | Greenpal", robots: { index: false } };

export default function SiteNotFound() {
  return <NotFoundContent />;
}
