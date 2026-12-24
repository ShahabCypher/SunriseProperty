import Link from "next/link";
import { Bath, BedDouble, Maximize2 } from "lucide-react";
import { FiHome, FiMapPin, FiStar } from "react-icons/fi";
import type { Property } from "@sunrise/shared";
import { cn } from "cn";
import { getImageSrc } from "@/lib/image";
import { formatPrice, primaryImage } from "@/lib/format";

type Props = { property: Property; viewMode?: "grid" | "list"; flushOnMobile?: boolean };

// Only the facts the listing actually has, so a plot of land never reads "0 beds"
const specs = ({ details }: Property) =>
  [
    details?.bedrooms
      ? {
          Icon: BedDouble,
          text: `${details.bedrooms} ${details.bedrooms === 1 ? "bed" : "beds"}`,
        }
      : null,
    details?.bathrooms
      ? {
          Icon: Bath,
          text: `${details.bathrooms} ${details.bathrooms === 1 ? "bath" : "baths"}`,
        }
      : null,
    details?.area?.value
      ? {
          Icon: Maximize2,
          text: `${details.area.value.toLocaleString("en-US")} ${details.area.unit === "sqm" ? "m²" : "sq ft"}`,
        }
      : null,
  ].filter((spec) => spec !== null);

export function PropertySpecs({ property }: { property: Property }) {
  return specs(property).map(({ Icon, text }) => (
    <span key={text} className="flex items-center gap-1 whitespace-nowrap xl:gap-1.5">
      <Icon className="h-3.5 w-3.5 shrink-0 text-main-gold" aria-hidden="true" />
      {text}
    </span>
  ));
}

const cardSurface = (flushOnMobile: boolean) =>
  cn(
    "group focus-visible:ring-2 focus-visible:ring-main-gold focus-visible:outline-none",
    flushOnMobile
      ? "bg-transparent transition-colors hover:bg-light-section-background/60 sm:rounded-2xl sm:border sm:border-black/8 sm:bg-pure-white sm:shadow-[0_2px_12px_rgba(0,0,0,0.06)] sm:transition-all sm:duration-300 sm:ease-out sm:hover:bg-pure-white sm:hover:shadow-[0_12px_28px_rgba(0,0,0,0.12)] sm:focus-visible:ring-offset-2"
      : "rounded-2xl border border-black/8 bg-pure-white shadow-[0_2px_12px_rgba(0,0,0,0.06)] transition-all duration-300 ease-out hover:shadow-[0_12px_28px_rgba(0,0,0,0.12)] focus-visible:ring-offset-2",
  );

function Photo({ property }: { property: Property }) {
  const image = primaryImage(property);
  return image ? (
    // eslint-disable-next-line @next/next/no-img-element -- images come from any host
    <img
      src={getImageSrc(image.url)}
      alt=""
      loading="lazy"
      decoding="async"
      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
    />
  ) : (
    <div className="flex h-full w-full items-center justify-center bg-light-section-background">
      <FiHome className="h-8 w-8 text-medium-gray sm:h-10 sm:w-10" aria-hidden="true" />
    </div>
  );
}

function FeaturedBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-main-gold/95 px-2.5 py-1 text-[11px] leading-none font-semibold tracking-wide text-primary-dark uppercase shadow-sm backdrop-blur-[2px]">
      <FiStar className="h-3 w-3 fill-current" aria-hidden="true" />
      Featured
    </span>
  );
}

export function PropertyCard({ property, viewMode = "grid", flushOnMobile = false }: Props) {
  const isList = viewMode === "list";
  const href = `/properties/${property._id}`;
  const location = [property.location?.city, property.location?.country].filter(Boolean).join(", ");

  return (
    <Link
      href={href}
      className={cn(
        "flex overflow-hidden",
        isList ? "flex-col sm:flex-row" : "h-full flex-col",
        cardSurface(flushOnMobile),
        !isList && (flushOnMobile ? "sm:hover:-translate-y-1" : "hover:-translate-y-1"),
      )}
    >
      <div
        className={cn(
          "relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-light-section-background",
          isList && "sm:aspect-auto sm:min-h-52 sm:w-64 md:w-72 lg:w-80",
        )}
      >
        <Photo property={property} />
        {property.isFeatured && (
          <div className="absolute top-3 right-3">
            <FeaturedBadge />
          </div>
        )}
      </div>

      <div
        className={cn(
          "flex min-w-0 flex-1 flex-col",
          flushOnMobile
            ? isList
              ? "px-4 pt-4 pb-5 sm:p-5 lg:p-6"
              : "px-4 pt-4 pb-5 sm:p-4 md:p-5 xl:p-6"
            : isList
              ? "p-4 sm:p-5 lg:p-6"
              : "p-4 md:p-5 xl:p-6",
        )}
      >
        <div className="flex items-baseline justify-between gap-2.5">
          <p
            className={cn(
              "truncate text-lg leading-tight font-bold tracking-tight text-gold-text tabular-nums",
              isList ? "sm:text-xl lg:text-2xl" : "md:text-xl xl:text-[1.375rem]",
            )}
          >
            {formatPrice(property.price)}
          </p>
          <span className="shrink-0 text-[11px] font-medium tracking-wider text-medium-gray uppercase">
            {property.propertyType}
          </span>
        </div>

        <h3
          className={cn(
            "mt-1.5 font-display text-[1.0625rem] leading-snug font-semibold text-primary-dark",
            isList
              ? "line-clamp-1 sm:line-clamp-2 sm:text-xl"
              : "line-clamp-1 md:text-lg xl:text-xl",
          )}
        >
          {property.name}
        </h3>

        {location && (
          <p className="mt-1 flex items-center gap-1 text-sm text-medium-gray">
            <FiMapPin className="h-3.5 w-3.5 shrink-0 text-main-gold" aria-hidden="true" />
            <span className="truncate">{location}</span>
          </p>
        )}

        {isList && property.description && (
          <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-medium-gray">
            {property.description}
          </p>
        )}

        {specs(property).length > 0 && (
          <div className="mt-auto pt-3.5 md:pt-4">
            <div
              className={cn(
                "flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-light-gold/30 pt-3 text-xs font-medium text-secondary-dark md:pt-3.5 xl:gap-x-4 xl:text-[13px]",
                isList && "sm:gap-x-4 sm:text-[13px]",
              )}
            >
              <PropertySpecs property={property} />
            </div>
          </div>
        )}
      </div>
    </Link>
  );
}
