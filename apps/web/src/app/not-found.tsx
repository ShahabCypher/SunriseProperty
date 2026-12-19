import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

// Rendered outside the (public) layout, so it brings the site header and footer itself
export default function NotFound() {
  return (
    <>
      <Header />
      <main
        id="main"
        className="mt-16 flex min-h-[70vh] flex-col items-center justify-center gap-4 bg-off-white px-4 text-center sm:mt-20"
      >
        <p className="text-sm tracking-widest text-medium-gray uppercase">404</p>
        <h1 className="font-display text-3xl font-bold text-primary-dark sm:text-4xl">
          This page doesn&apos;t exist
        </h1>
        <p className="max-w-md text-medium-gray">
          The link may be old or the listing may have been removed.
        </p>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <Link href="/properties" className={buttonVariants({ size: "xl" })}>
            Browse properties
          </Link>
          <Link href="/" className={buttonVariants({ variant: "gold", size: "xl" })}>
            Back to home
          </Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
