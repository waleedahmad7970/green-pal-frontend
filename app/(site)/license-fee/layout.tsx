import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SHOW_FRANCHISE } from "@/lib/site/features";

export const metadata: Metadata = { title: "License Fee" };

export default function LicenseFeeLayout({ children }: { children: React.ReactNode }) {
  // when hidden, old links go to the home page
  if (!SHOW_FRANCHISE) redirect("/");
  return children;
}
