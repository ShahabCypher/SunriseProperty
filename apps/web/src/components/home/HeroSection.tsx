import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { HeroSlideshow } from "./HeroSlideshow";

export function HeroSection({ images }: { images: string[] }) {
  return (
    <section className="w-full animate-fade-in">
      <div className="relative flex min-h-screen items-center bg-[url('/images/hero-bg.webp')] bg-cover bg-center py-15">
        <HeroSlideshow images={images} />
        <div className="relative container mx-auto flex justify-center px-5">
          {/* Blue glass panel: tinted enough for white text, see-through enough to show the photos */}
          <div className="flex flex-col items-center rounded-2xl border border-white/20 bg-gradient-to-br from-primary-dark/75 to-ocean-blue/60 p-6 text-center shadow-2xl backdrop-blur-sm text-shadow-[0_2px_6px_rgb(0_0_0/0.3),0_0_16px_rgb(255_255_255/0.25)] md:w-3/4 md:p-12">
            <h1 className="font-display text-4xl font-extrabold text-pure-white md:text-6xl">
              Discover{" "}
              <span className="bg-gradient-to-r from-main-gold to-light-gold bg-clip-text text-transparent text-shadow-none drop-shadow-[0_0_8px_rgb(255_255_255/0.35)]">
                Luxury
              </span>{" "}
              Coastal Properties
            </h1>
            <p className="mt-5 text-xl font-light text-pure-white md:text-2xl">
              Waterfront living, curated by Sunrise Properties
            </p>
            <Link
              href="/properties"
              className={buttonVariants({ size: "xl", className: "mt-8 text-shadow-none" })}
            >
              Explore Properties
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
