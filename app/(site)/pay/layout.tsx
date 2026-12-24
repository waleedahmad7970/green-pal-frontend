import type { Metadata } from "next";

// Pay now pages are private links sent to one customer: keep them out of search engines
export const metadata: Metadata = {
  title: "Pay Greenpal",
  robots: { index: false, follow: false },
};

export default function PayLayout({ children }: { children: React.ReactNode }) {
  return children;
}
