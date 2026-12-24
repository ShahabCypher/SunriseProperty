import Link from "next/link";
import type { Property } from "@sunrise/shared";
import { serverGet } from "@/lib/server-api";
import type { PropertyList } from "@/services/properties";
import { buttonVariants } from "@/components/ui/button";
import { PropertyCard } from "./PropertyCard";

const NEARBY_METERS = 60000;

// Homes in the same area, closest in price first; other homes fill up what the area can't
async function getSimilar(property: Property) {
  const list = async (params: Record<string, number>) =>
    (await serverGet<PropertyList>("/properties", { limit: 12, ...params }).catch(() => null))
      ?.properties ?? [];

  const [longitude, latitude] = property.location.coordinates.coordinates;
  const nearby = await list({ latitude, longitude, radius: NEARBY_METERS });
  const others = nearby.length > 3 ? [] : await list({});

  const gap = ({ price }: Property) => Math.abs(price.amount - property.price.amount);
  const homes = new Map(
    [...nearby.toSorted((a, b) => gap(a) - gap(b)), ...others].map((home) => [home._id, home]),
  );
  homes.delete(property._id);
  return [...homes.values()].slice(0, 3);
}

export async function SimilarHomes({ property }: { property: Property }) {
  const homes = await getSimilar(property);

  return (
    <section id="similar-homes" className="mt-12 scroll-mt-24 border-t border-gray-200 pt-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold text-primary-dark sm:text-3xl">
          You may also like
        </h2>
        <Link href="/properties" className={buttonVariants({ variant: "outline" })}>
          View all properties
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {homes.map((home) => (
          <PropertyCard key={home._id} property={home} />
        ))}
      </div>
    </section>
  );
}
