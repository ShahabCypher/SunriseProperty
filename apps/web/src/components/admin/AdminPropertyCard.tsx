import { FiHome, FiMapPin, FiStar } from "react-icons/fi";
import type { Property } from "@sunrise/shared";
import { getImageSrc } from "@/lib/image";
import { formatPrice, primaryImage } from "@/lib/format";
import { StatusBadge } from "./StatusBadge";
import { PropertyActions } from "./PropertyActions";

export function AdminPropertyCard({ property }: { property: Property }) {
  const image = primaryImage(property);

  return (
    <div className="bg-pure-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-200">
      <div className="relative">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element -- images come from any host
          <img src={getImageSrc(image.url)} alt={property.name} className="w-full h-48 object-cover" />
        ) : (
          <div className="w-full h-48 bg-light-section-background flex items-center justify-center">
            <FiHome className="h-12 w-12 text-medium-gray" />
          </div>
        )}

        <div className="absolute top-3 left-3 flex gap-2">
          <StatusBadge status={property.status} />
          {property.isFeatured && (
            <span className="px-2 py-0.5 bg-main-gold text-pure-white rounded-full text-xs font-medium flex items-center">
              <FiStar className="w-3 h-3 mr-1" />
              Featured
            </span>
          )}
        </div>
      </div>

      <div className="p-4">
        <h3 className="text-lg font-semibold text-primary-dark mb-2 truncate">{property.name}</h3>
        <p className="text-medium-gray text-sm mb-3 flex items-center">
          <FiMapPin className="w-4 h-4 mr-1" />
          {property.location?.city}, {property.location?.country}
        </p>

        <div className="flex justify-between items-center mb-4">
          <span className="text-xl font-bold text-main-gold">{formatPrice(property.price)}</span>
          <span className="text-sm text-medium-gray capitalize">{property.propertyType}</span>
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs text-medium-gray mb-4">
          <span>{property.details?.bedrooms || 0} beds</span>
          <span>{property.details?.bathrooms || 0} baths</span>
          <span>
            {property.details?.area?.value || 0} {property.details?.area?.unit}
          </span>
        </div>

        <div className="pt-3 border-t border-gray-200">
          <PropertyActions property={property} />
        </div>
      </div>
    </div>
  );
}
