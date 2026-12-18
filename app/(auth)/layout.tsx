import ContentsquareTag from "@/components/ContentsquareTag";

// Customer login and register pages: only adds Contentsquare tracking.
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ContentsquareTag />
      {children}
    </>
  );
}
