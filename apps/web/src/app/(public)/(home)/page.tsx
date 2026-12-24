import { serverGet } from "@/lib/server-api";
import type { PropertyList } from "@/services/properties";
import { HeroSection } from "@/components/home/HeroSection";
import { LatestSection } from "@/components/home/LatestSection";
import { LocationsSection } from "@/components/home/LocationsSection";
import { CounterSection } from "@/components/home/CounterSection";

// The page still works without listings (e.g. a build with no API): those sections are left out
const getHomes = async (params: Record<string, string | number | boolean>) =>
  (await serverGet<PropertyList>("/properties", params).catch(() => null))?.properties ?? [];

export default async function HomePage() {
  const featured = await getHomes({
    isFeatured: true,
    sortBy: "price.amount",
    sortOrder: "desc",
    limit: 100,
  });
  // The newest homes the slideshow doesn't already show
  const shown = new Set(featured.map(({ _id }) => _id));
  const latest = (await getHomes({ limit: Math.min(featured.length + 3, 100) }))
    .filter(({ _id }) => !shown.has(_id))
    .slice(0, 3);

  return (
    <>
      <HeroSection properties={featured} />
      <LatestSection properties={latest} />
      <LocationsSection />
      <CounterSection />
    </>
  );
}
