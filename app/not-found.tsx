import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NotFoundContent from "@/components/NotFoundContent";

// Any unknown address: the 404 page with the site's header and footer
export const metadata: Metadata = { title: "Page not found | Greenpal", robots: { index: false } };

export default function NotFound() {
  return (
    <>
      <Header />
      <main>
        <NotFoundContent />
      </main>
      <Footer />
    </>
  );
}
