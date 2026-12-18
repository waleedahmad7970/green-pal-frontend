import SmoothScroll from "@/components/SmoothScroll";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RouteEffects from "@/components/RouteEffects";
import CartSync from "@/components/CartSync";
import ContentsquareTag from "@/components/ContentsquareTag";

export default function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SmoothScroll>
      <RouteEffects />
      <CartSync />
      <ContentsquareTag />
      <Header />
      <main>{children}</main>
      <Footer />
    </SmoothScroll>
  );
}
