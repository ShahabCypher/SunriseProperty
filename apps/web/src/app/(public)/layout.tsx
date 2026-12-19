import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      <main className="mt-16 sm:mt-20 bg-off-white">{children}</main>
      <Footer />
    </>
  );
}
