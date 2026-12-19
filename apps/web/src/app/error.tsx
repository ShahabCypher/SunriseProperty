"use client";

import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div
      role="alert"
      className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 py-16 text-center"
    >
      <h1 className="font-display text-3xl font-bold text-primary-dark">Something went wrong</h1>
      <p className="max-w-md text-medium-gray">
        This page couldn&apos;t load. Try again, or come back in a moment.
      </p>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <Button size="xl" onClick={reset}>
          Try again
        </Button>
        <Link href="/" className={buttonVariants({ variant: "gold", size: "xl" })}>
          Back to home
        </Link>
      </div>
    </div>
  );
}
