import type { Property } from "@sunrise/shared";
import Link from "next/link";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { PropertyCard } from "@/components/properties/PropertyCard";

// On two-column screens the third card sits centered under the first two at the same width
const cellClass = [
  "",
  "",
  "md:col-span-2 md:mx-auto md:w-[calc(50%-1rem)] xl:col-span-1 xl:mx-0 xl:w-auto",
];

export function LatestSection({ properties }: { properties: Property[] }) {
  if (properties.length === 0) return null;
  return (
    <section className="bg-off-white py-12 sm:py-16 lg:py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="section-title text-primary-dark">Latest Homes</h2>
          <p className="mx-auto mt-3 max-w-2xl text-base leading-relaxed text-medium-gray sm:mt-4">
            The newest additions to our collection in Dubai, Los Angeles and Miami
          </p>
        </div>

        <div className="mx-auto mt-8 grid max-w-7xl grid-cols-1 gap-6 sm:mt-10 sm:gap-8 md:grid-cols-2 xl:grid-cols-3">
          {properties.map((property, index) => (
            <div key={property._id} className={cn("*:h-full", cellClass[index])}>
              <PropertyCard property={property} />
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link href="/properties" className={buttonVariants({ variant: "gold", size: "xl" })}>
            View all properties
          </Link>
        </div>
      </div>
    </section>
  );
}
