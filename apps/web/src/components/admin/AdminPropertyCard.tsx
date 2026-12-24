import { FiHome, FiMapPin, FiStar } from "react-icons/fi";
import type { Property } from "@sunrise/shared";
import { getImageSrc } from "@/lib/image";
import { formatPrice, primaryImage } from "@/lib/format";
import { PropertySpecs } from "@/components/properties/PropertyCard";
import { PropertyActions } from "./PropertyActions";

export function AdminPropertyCard({ property }: { property: Property }) {
  const image = primaryImage(property);

  return (
    <div className="overflow-hidden rounded-lg border border-gray-200 bg-pure-white shadow-md transition-shadow duration-200 hover:shadow-lg">
      <div className="relative">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element -- images come from any host
          <img
            src={getImageSrc(image.url)}
            alt={property.name}
            className="h-48 w-full object-cover"
          />
        ) : (
          <div className="flex h-48 w-full items-center justify-center bg-light-section-background">
            <FiHome className="h-12 w-12 text-medium-gray" />
          </div>
        )}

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
        <h3 className="mb-2 truncate text-lg font-semibold text-primary-dark">{property.name}</h3>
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
