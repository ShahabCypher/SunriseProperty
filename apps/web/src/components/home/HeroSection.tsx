import { SearchForm } from "./SearchForm";
import { HeroSlideshow } from "./HeroSlideshow";

export function HeroSection({ images }: { images: string[] }) {
  return (
    <section className="w-full animate-fade-in">
      <div className="relative bg-[url('/images/hero-bg.webp')] bg-cover bg-center pb-12 sm:pb-16 md:h-fit md:pt-15 lg:pb-20 xl:pb-24">
        <HeroSlideshow images={images} />
        {/* Dark scrim keeps the white text readable without hiding the photos */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/20 to-black/50" aria-hidden="true" />
        <div className="relative container mx-auto flex h-full flex-col items-center md:justify-center">
          <div className="mx-5 mt-16 flex flex-col items-center text-center text-shadow-lg/30 md:m-0 md:w-3/4">
            <h1 className="font-display text-4xl font-extrabold text-pure-white text-shadow-[0_1px_2px_rgb(0_0_0/0.3),0_3px_2px_rgb(0_0_0/0.3),0_4px_8px_rgb(0_0_0/0.3),0_0_24px_rgb(255_255_255/0.5)] md:text-6xl">
              Discover{" "}
              <span className="bg-gradient-to-r from-main-gold to-light-gold bg-clip-text text-transparent text-shadow-none">
                Luxury
              </span>{" "}
              Coastal Properties
            </h1>
            <p className="mt-5 text-xl font-light text-pure-white text-shadow-md/50 md:text-2xl">
              Waterfront living, curated by Sunrise Properties
            </p>
          </div>

          <div className="mt-10 w-[90%] md:mt-16">
            <SearchForm />
          </div>
        </div>
      </div>
    </section>
  );
}
