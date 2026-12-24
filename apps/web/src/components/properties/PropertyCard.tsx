import Link from "next/link";
import { FiHome, FiMapPin, FiSquare, FiStar } from "react-icons/fi";
import { FaBath, FaBed } from "react-icons/fa";
import type { Property } from "@sunrise/shared";
import { cn } from "cn";
import { getImageSrc } from "@/lib/image";
import { formatPrice, primaryImage } from "@/lib/format";

type Props = { property: Property; viewMode?: "grid" | "list"; flushOnMobile?: boolean };

// Only the facts the listing actually has, so a plot of land never reads "0 beds"
const specs = ({ details }: Property) =>
  [
    details?.bedrooms ? { Icon: FaBed, text: `${details.bedrooms} beds` } : null,
    details?.bathrooms ? { Icon: FaBath, text: `${details.bathrooms} baths` } : null,
    details?.area?.value
      ? {
          Icon: FiSquare,
          text: `${details.area.value.toLocaleString("en-US")} ${details.area.unit}`,
        }
      : null,
  ].filter((spec) => spec !== null);

const focusRing = (flushOnMobile: boolean) =>
  cn(
    "focus-visible:ring-2 focus-visible:ring-main-gold focus-visible:outline-none",
    flushOnMobile ? "sm:focus-visible:ring-offset-2" : "focus-visible:ring-offset-2",
  );

function Photo({ property, className }: { property: Property; className: string }) {
  const image = primaryImage(property);
  return image ? (
    // eslint-disable-next-line @next/next/no-img-element -- images come from any host
    <img
      src={getImageSrc(image.url)}
      alt=""
      loading="lazy"
      decoding="async"
      className={cn("h-full w-full object-cover", className)}
    />
  ) : (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center bg-light-section-background",
        className,
      )}
    >
      <FiHome className="h-8 w-8 text-medium-gray sm:h-12 sm:w-12" aria-hidden="true" />
    </div>
  );
}

function FeaturedBadge() {
  return (
    <span className="flex items-center rounded-full bg-main-gold px-2 py-1 text-xs font-medium text-primary-dark">
      <FiStar className="mr-1 h-3 w-3" aria-hidden="true" />
      Featured
    </span>
  );
}

export function PropertyCard({ property, viewMode = "grid", flushOnMobile = false }: Props) {
  const href = `/properties/${property._id}`;
  const location = `${property.location?.city}, ${property.location?.country}`;

  if (viewMode === "list") {
    return (
      <Link
        href={href}
        className={cn(
          flushOnMobile
            ? "flex flex-col overflow-hidden bg-transparent transition-colors hover:bg-light-section-background/60 sm:flex-row sm:rounded-lg sm:border sm:border-gray-200 sm:bg-pure-white sm:shadow-md sm:transition-shadow sm:duration-200 sm:hover:bg-pure-white sm:hover:shadow-lg"
            : "flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-pure-white shadow-md transition-shadow duration-200 hover:shadow-lg sm:flex-row",
          focusRing(flushOnMobile),
        )}
      >
        <div className="h-48 w-full flex-shrink-0 sm:w-80">
          <Photo property={property} className="" />
        </div>

        <div className="flex-1 p-4 sm:p-6">
          <div className="mb-3 flex flex-col gap-2 sm:mb-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex-1">
              <h3 className="mb-2 text-lg font-semibold text-primary-dark sm:text-xl">
                {property.name}
              </h3>
              <p className="flex items-center text-sm text-medium-gray sm:text-base">
                <FiMapPin className="mr-1 h-4 w-4" aria-hidden="true" />
                {location}
              </p>
            </div>
            {property.isFeatured && (
              <div className="self-start">
                <FeaturedBadge />
              </div>
            )}
          </div>

          <div className="mb-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-medium-gray sm:mb-4">
            {specs(property).map(({ Icon, text }) => (
              <span key={text} className="flex items-center">
                <Icon className="mr-2 h-4 w-4" aria-hidden="true" />
                {text}
              </span>
            ))}
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-lg font-bold text-gold-text sm:text-2xl">
              {formatPrice(property.price)}
            </span>
            <span className="self-start rounded-full bg-light-section-background px-3 py-1 text-sm text-medium-gray capitalize">
              {property.propertyType}
            </span>
          </div>

          {property.description && (
            <p className="mt-3 line-clamp-2 text-sm text-medium-gray">{property.description}</p>
          )}
        </div>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className={cn(
        flushOnMobile
          ? "block bg-transparent transition-colors hover:bg-light-section-background/60 sm:rounded-2xl sm:bg-white sm:shadow-[0_0_10px_rgba(0,0,0,0.1)] sm:transition-all sm:duration-300 sm:ease-in-out sm:hover:-translate-y-2 sm:hover:bg-white sm:hover:shadow-[0_0_30px_5px_rgba(0,0,0,0.2)]"
          : "block rounded-2xl bg-white shadow-[0_0_10px_rgba(0,0,0,0.1)] transition-all duration-300 ease-in-out hover:-translate-y-2 hover:shadow-[0_0_30px_5px_rgba(0,0,0,0.2)]",
        focusRing(flushOnMobile),
      )}
    >
      <div className="relative h-48 sm:h-56 md:h-64">
        <Photo
          property={property}
          className={flushOnMobile ? "sm:rounded-t-2xl" : "rounded-t-2xl"}
        />
        {property.isFeatured && (
          <div className="absolute top-3 right-3">
            <FeaturedBadge />
          </div>
        )}
      </div>

      <div className="p-4 sm:p-6 lg:p-8">
        <p className="bg-gradient-to-r from-dark-gold to-gold-text bg-clip-text text-xl font-bold tracking-wide text-transparent sm:text-2xl lg:text-3xl">
          {formatPrice(property.price)}
        </p>
        <h3 className="mt-3 line-clamp-1 font-display text-lg font-semibold tracking-wider text-primary-dark sm:mt-4 sm:text-xl">
          {property.name}
        </h3>
        <p className="mt-2 flex items-center text-sm tracking-wider text-medium-gray sm:mt-4 sm:text-base">
          <FiMapPin className="mr-1 h-4 w-4 text-main-gold" aria-hidden="true" />
          {location}
        </p>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-light-gold/30 pt-4 text-xs text-medium-gray sm:mt-6 sm:gap-4 sm:pt-6 sm:text-sm">
          {specs(property).map(({ Icon, text }) => (
            <span key={text} className="flex items-center">
              <Icon className="mr-1 h-3 w-3 text-main-gold" aria-hidden="true" />
              {text}
            </span>
          ))}
          <span className="capitalize">{property.propertyType}</span>
        </div>
      </div>
    </Link>
  );
}
