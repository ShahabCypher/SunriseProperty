import type { Property } from "@sunrise/shared";
import Link from "next/link";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { PropertyCard } from "@/components/properties/PropertyCard";

// On two-column screens the third card sits centered under the first two at the same width
const cellClass = [
  "",
  "",
  "md:col-span-2 md:mx-auto md:w-[calc(50%-1rem)] lg:w-[calc(50%-1.25rem)] xl:col-span-1 xl:w-auto",
];

export function HandpickedSection({ properties }: { properties: Property[] }) {
  return (
    <section className="w-full bg-light-blue-tint py-12 sm:py-16 lg:py-20 xl:py-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <div className="text-sm font-medium tracking-wider text-medium-gray uppercase sm:text-base sm:tracking-widest lg:text-lg">
            Handpicked Collection
          </div>

          <h2 className="mt-4 font-display text-3xl font-semibold text-primary-dark sm:mt-6 sm:text-4xl md:text-5xl lg:mt-8 lg:text-6xl">
            Featured{" "}
            <span className="bg-gradient-to-r from-dark-gold to-gold-text bg-clip-text text-transparent">
              Luxury
            </span>{" "}
            Properties
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-medium-gray sm:mt-6 sm:text-base lg:mt-8 lg:text-lg">
            Discover our curated selection of the most prestigious waterfront properties in the
            world&apos;s most desirable coastal destinations
          </p>
        </div>

        <div className="mt-8 sm:mt-12 lg:mt-16">
          {properties.length > 0 ? (
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:gap-10 xl:grid-cols-3">
              {properties.slice(0, 3).map((property, index) => (
                <div
                  key={property._id}
                  className={cn("animate-slide-up *:h-full", cellClass[index])}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <PropertyCard property={property} />
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <p className="text-lg text-medium-gray">
                No featured properties available right now.
              </p>
            </div>
          )}
        </div>

        <div className="mt-10 text-center sm:mt-12">
          <Link href="/properties" className={buttonVariants({ variant: "gold", size: "xl" })}>
            View all properties
          </Link>
        </div>
      </div>
    </section>
  );
}
