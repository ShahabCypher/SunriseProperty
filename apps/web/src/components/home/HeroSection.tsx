import type { Property } from "@sunrise/shared";
import { formatPrice, primaryImage } from "@/lib/format";
import { getImageSrc } from "@/lib/image";
import { HeroSlideshow, type HeroSlide } from "./HeroSlideshow";

export function HeroSection({ properties }: { properties: Property[] }) {
  const slides: HeroSlide[] = properties.map((p) => ({
    id: p._id,
    image: getImageSrc(primaryImage(p)?.url),
    name: p.name,
    location: [p.location?.city, p.location?.country].filter(Boolean).join(", "),
    price: formatPrice(p.price),
    size: p.details?.area?.value
      ? `${p.details.area.value.toLocaleString("en-US")} ${p.details.area.unit}`
      : null,
  }));

  return (
    <section className="w-full animate-fade-in">
      <div className="relative flex min-h-screen flex-col justify-end overflow-hidden bg-[url('/images/hero-bg.webp')] bg-cover bg-center">
        <h1 className="sr-only">Sunrise Property — Featured Luxury Coastal Properties</h1>
        <HeroSlideshow slides={slides} />
      </div>
    </section>
  );
}
