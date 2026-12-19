import Link from "next/link";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-off-white px-4 text-center">
      <p className="text-sm tracking-widest text-medium-gray uppercase">404</p>
      <h1 className="font-display text-3xl font-bold text-primary-dark sm:text-4xl">
        This page doesn&apos;t exist
      </h1>
      <Link href="/" className={cn(buttonVariants({ size: "xl" }), "mt-2")}>
        Back to home
      </Link>
    </main>
  );
}
