import { LocationsGrid } from "@/components/locations/LocationsGrid";

export function LocationsSection() {
  return (
    <section className="w-full bg-primary-dark py-12 sm:py-16 lg:py-20 xl:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <div className="text-sm font-medium tracking-wider text-light-gray uppercase sm:text-base sm:tracking-widest lg:text-lg">
            Prime Destinations
          </div>

          <h2 className="mt-4 font-display text-3xl font-semibold text-coastal-tint sm:mt-6 sm:text-4xl md:text-5xl lg:mt-8 lg:text-6xl">
            Luxury{" "}
            <span className="bg-gradient-to-r from-light-gold to-dark-gold bg-clip-text text-transparent">
              Coastal
            </span>{" "}
            Markets
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-light-gray sm:mt-6 sm:text-base lg:mt-8 lg:text-lg">
            Explore the world&apos;s most prestigious waterfront communities where luxury meets
            lifestyle
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-7xl sm:mt-12 lg:mt-16">
          <LocationsGrid />
        </div>
      </div>
    </section>
  );
}
