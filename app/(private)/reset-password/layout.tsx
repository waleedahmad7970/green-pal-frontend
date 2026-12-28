import type { Metadata } from "next";

// The reset link carries a secret one-time code in its address: keep the page out of search
// engines, and outside the site and login layouts so no tracking script (Contentsquare) sees it.
export const metadata: Metadata = {
  title: "Choose a new password | Greenpal",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function ResetPasswordLayout({ children }: { children: React.ReactNode }) {
  return children;
}
