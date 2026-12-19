import { SearchForm } from "./SearchForm";
import { HeroSlideshow } from "./HeroSlideshow";

export function HeroSection({ images }: { images: string[] }) {
  return (
    <section className="w-full animate-fade-in">
      <div className="relative min-h-screen bg-[url('/images/hero-bg.webp')] bg-cover bg-center pb-5 md:h-fit md:py-15">
        <HeroSlideshow images={images} />
        <div className="relative container mx-auto flex h-full flex-col items-center md:justify-center">
          {/* Card */}
          <div className="mx-5 mt-10 flex flex-col items-center rounded-2xl bg-off-white/65 p-4 text-center shadow-[0_0_10px_rgba(0,0,0,0.2)] backdrop-blur-sm md:m-0 md:w-3/5 md:p-10">
            <h1 className="font-display text-4xl font-extrabold text-primary-dark md:text-5xl">
              Discover{" "}
              <span className="bg-gradient-to-r from-dark-gold to-gold-text bg-clip-text text-transparent">
                Luxury
              </span>{" "}
              Coastal Properties
            </h1>
            <p className="mt-5 px-2 text-lg text-medium-gray md:w-4/5 md:px-0">
              Experience the finest waterfront estates in Dubai, Los Angeles, and Miami with
              unparalleled ocean views and sophisticated amenities
            </p>
          </div>

          <div className="mt-10 w-[90%] md:mt-20">
            <SearchForm />
          </div>
        </div>
      </div>
    </section>
  );
}
