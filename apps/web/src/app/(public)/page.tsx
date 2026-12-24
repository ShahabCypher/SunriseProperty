import type { Property } from "@sunrise/shared";
import { serverGet } from "@/lib/server-api";
import type { PropertyList } from "@/services/properties";
import { HeroSection } from "@/components/home/HeroSection";
import { HandpickedSection } from "@/components/home/HandpickedSection";
import { LocationsSection } from "@/components/home/LocationsSection";
import { CounterSection } from "@/components/home/CounterSection";

const topPriced = async (extra: Record<string, string | number | boolean> = {}) =>
  (
    await serverGet<PropertyList>("/properties", {
      sortBy: "price.amount",
      sortOrder: "desc",
      limit: 3,
      ...extra,
    })
  )?.properties ?? [];

// Listings the admin marked as featured first, topped up with the priciest ones
async function getHandpicked(featured: Property[]): Promise<Property[]> {
  if (featured.length >= 3) return featured.slice(0, 3);
  const ids = new Set(featured.map((p) => p._id));
  const rest = (await topPriced()).filter((p) => !ids.has(p._id));
  return [...featured, ...rest].slice(0, 3);
}

export default async function HomePage() {
  const featured = await topPriced({ isFeatured: true, limit: 100 });
  const handpicked = await getHandpicked(featured);

  return (
    <>
      <HeroSection properties={featured} />
      <HandpickedSection properties={handpicked} />
      <LocationsSection />
      <CounterSection />
    </>
  );
}
