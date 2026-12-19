import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-off-white px-4 text-center">
      <p className="text-sm tracking-widest text-medium-gray uppercase">404</p>
      <h1 className="font-display text-3xl font-bold text-primary-dark sm:text-4xl">
        This page doesn&apos;t exist
      </h1>
      <Link
        href="/"
        className="mt-2 rounded-full bg-gradient-to-r from-light-gold to-main-gold px-6 py-3 font-medium text-primary-dark transition-shadow hover:shadow-lg"
      >
        Back to home
      </Link>
    </main>
  );
}
