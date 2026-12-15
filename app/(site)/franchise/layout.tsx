import { redirect } from "next/navigation";
import { SHOW_FRANCHISE } from "@/lib/site/features";

export default function FranchiseLayout({ children }: { children: React.ReactNode }) {
  // hidden for now: old links go to the home page
  if (!SHOW_FRANCHISE) redirect("/");
  return children;
}
