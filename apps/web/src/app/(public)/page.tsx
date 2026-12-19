import type { Property } from "@sunrise/shared";
import { serverGet } from "@/lib/server-api";
import { primaryImage } from "@/lib/format";
import { getImageSrc } from "@/lib/image";
import type { PropertyList } from "@/services/properties";
import { HeroSection } from "@/components/home/HeroSection";
import { HandpickedSection } from "@/components/home/HandpickedSection";
import { LocationsSection } from "@/components/home/LocationsSection";
import { CounterSection } from "@/components/home/CounterSection";

const topPriced = async (extra: Record<string, string | boolean> = {}) =>
  (
    await serverGet<PropertyList>("/properties", {
      sortBy: "price.amount",
      sortOrder: "desc",
      limit: 3,
      ...extra,
    })
  )?.properties ?? [];

// Listings the admin marked as featured first, topped up with the priciest ones
async function getHandpicked(): Promise<Property[]> {
  const featured = await topPriced({ isFeatured: true });
  if (featured.length >= 3) return featured;
  const ids = new Set(featured.map((p) => p._id));
  const rest = (await topPriced()).filter((p) => !ids.has(p._id));
  return [...featured, ...rest].slice(0, 3);
}

// Main image of every listing for the hero slideshow (the API caps a page at 100)
async function getHeroImages(): Promise<string[]> {
  const list = await serverGet<PropertyList>("/properties", { limit: 100 });
  return (list?.properties ?? []).map((p) => getImageSrc(primaryImage(p)?.url)).filter(Boolean);
}

export default async function HomePage() {
  const [properties, heroImages] = await Promise.all([getHandpicked(), getHeroImages()]);

  return (
    <>
      <HeroSection images={heroImages} />
      <HandpickedSection properties={properties} />
      <LocationsSection />
      <CounterSection />
    </>
  );
}
