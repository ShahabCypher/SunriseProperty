import Link from "next/link";
import { FiMapPin, FiStar } from "react-icons/fi";
import type { Property } from "@sunrise/shared";
import { formatPrice, primaryImage } from "@/lib/format";
import { Skeleton } from "@/components/ui/skeleton";
import { PropertyPhoto } from "@/components/PropertyPhoto";
import { PropertySpecs } from "@/components/properties/PropertyCard";
import { PropertyActions } from "./PropertyActions";

export function AdminPropertyCard({ property }: { property: Property }) {
  const href = `/admin/properties/${property._id}/view`;

  return (
    <div className="overflow-hidden bg-pure-white sm:surface sm:transition-shadow sm:duration-200 sm:hover:shadow-card-hover">
      <div className="relative">
        {/* The name below is the same link, so keyboards and screen readers get it once */}
        <Link href={href} tabIndex={-1} aria-hidden="true">
          <PropertyPhoto
            url={primaryImage(property)?.url}
            loading="lazy"
            className="aspect-[16/10] w-full object-cover sm:aspect-auto sm:h-48"
          />
        </Link>

        {property.isFeatured && (
          <div className="absolute top-3 left-3">
            <span className="flex items-center rounded-full bg-main-gold px-2 py-0.5 text-xs font-medium text-primary-dark">
              <FiStar className="mr-1 h-3 w-3" />
              Featured
            </span>
          </div>
        )}
      </div>

      <div className="p-4">
        <h2 className="mb-2 truncate text-lg font-semibold text-primary-dark">
          <Link href={href} className="hover:underline">
            {property.name}
          </Link>
        </h2>
        <p className="mb-3 flex items-center text-sm text-medium-gray">
          <FiMapPin className="mr-1 h-4 w-4" />
          {property.location?.city}, {property.location?.country}
        </p>

        <div className="mb-4 flex items-center justify-between">
          <span className="text-xl font-bold text-gold-text">{formatPrice(property.price)}</span>
          <span className="text-sm text-medium-gray capitalize">{property.propertyType}</span>
        </div>

        <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs font-medium text-secondary-dark">
          <PropertySpecs property={property} />
        </div>

        <div className="border-t border-gray-200 pt-3">
          <PropertyActions property={property} />
        </div>
      </div>
    </div>
  );
}

export function AdminPropertyCardSkeleton() {
  return (
    <div className="overflow-hidden bg-pure-white sm:surface">
      <Skeleton className="aspect-[16/10] w-full rounded-none sm:aspect-auto sm:h-48" />
      <div className="p-4">
        <Skeleton className="mb-3 h-6 w-3/4" />
        <Skeleton className="mb-4 h-4 w-1/3" />
        <div className="mb-4 flex items-center justify-between">
          <Skeleton className="h-7 w-32" />
          <Skeleton className="h-4 w-12" />
        </div>
        <Skeleton className="mb-4 h-4 w-2/3" />
        <div className="flex items-center justify-between border-t border-gray-200 pt-3">
          <Skeleton className="h-8 w-28" />
          <Skeleton className="h-8 w-36" />
        </div>
      </div>
    </div>
  );
}
