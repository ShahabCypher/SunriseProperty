import type { Property } from "@sunrise/shared";
import { cn } from "cn";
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
    <section id="hero" className="-mt-16 w-full animate-fade-in sm:-mt-20">
      <div
        className={cn(
          "relative h-svh max-h-[520px] min-h-[440px] overflow-hidden bg-footer-dark sm:max-h-[640px] lg:max-h-[800px]",
          slides.length === 0 && "bg-[url('/images/hero-bg.webp')] bg-cover bg-center",
        )}
      >
        <h1 className="sr-only">Sunrise Property — Featured Luxury Coastal Properties</h1>
        {/* Top scrim keeps the transparent navbar legible over bright skies and photos */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-28 bg-gradient-to-b from-black/55 via-black/40 to-transparent sm:h-32"
        />
        <HeroSlideshow slides={slides} />
      </div>
    </section>
  );
}
