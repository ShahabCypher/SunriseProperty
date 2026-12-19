import Link from "next/link";

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center gap-4 bg-off-white px-4 text-center">
      <p className="text-sm uppercase tracking-widest text-medium-gray">404</p>
      <h1 className="text-3xl sm:text-4xl font-bold font-display text-primary-dark">
        This page doesn&apos;t exist
      </h1>
      <Link
        href="/"
        className="mt-2 bg-gradient-to-r from-light-gold to-dark-gold text-white px-6 py-3 rounded-full font-medium hover:shadow-lg transition-shadow"
      >
        Back to home
      </Link>
    </main>
  );
}
