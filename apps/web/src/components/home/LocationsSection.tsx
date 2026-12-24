import { LocationsGrid } from "@/components/locations/LocationsGrid";

export function LocationsSection() {
  return (
    <section className="border-y border-gray-200 bg-light-section-background py-12 sm:py-16 lg:py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="section-title text-primary-dark">Luxury Coastal Markets</h2>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-medium-gray sm:mt-4">
            Explore the world&apos;s most prestigious waterfront communities where luxury meets
            lifestyle
          </p>
        </div>

        <div className="mx-auto mt-8 max-w-7xl sm:mt-10">
          <LocationsGrid />
        </div>
      </div>
    </section>
  );
}
