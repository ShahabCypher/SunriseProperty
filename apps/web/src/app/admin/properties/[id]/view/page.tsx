"use client";

import { use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FiEdit, FiExternalLink, FiMapPin, FiStar } from "react-icons/fi";
import { formatDate, formatPrice } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import { getImageSrc } from "@/lib/image";
import { useProperty } from "@/queries/properties";
import { AdminLoadingState } from "@/components/admin/AdminLoadingState";
import { PropertyActions } from "@/components/admin/PropertyActions";
import { PageHeading } from "@/components/admin/PageHeading";
import { PropertyNotFound } from "@/components/admin/PropertyNotFound";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { PropertyMap } from "@/components/properties/PropertyMapLazy";

const card = "bg-pure-white rounded-lg shadow-md border border-gray-200 p-6";
const title = "text-lg font-semibold text-primary-dark mb-4";

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-medium-gray">{label}</span>
      <span className="text-right text-primary-dark">{children}</span>
    </div>
  );
}

export default function AdminPropertyView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: property, isPending, error, refetch } = useProperty(id);

  if (isPending) return <AdminLoadingState message="Loading property..." />;
  if (!property) return <PropertyNotFound error={error} retry={() => refetch()} />;

  const { details, location } = property;

  return (
    <div className="space-y-6">
      <PageHeading title={property.name} subtitle="Property Details">
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link
            href={`/properties/${id}`}
            target="_blank"
            className={buttonVariants({ variant: "outline" })}
          >
            <FiExternalLink />
            View on site
          </Link>
          <Link href={`/admin/properties/${id}/edit`} className={buttonVariants()}>
            <FiEdit />
            Edit Property
          </Link>
        </div>
      </PageHeading>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {property.images?.length > 0 && (
            <div className={card}>
              <h3 className={title}>Images</h3>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {property.images.map((image, index) => (
                  <div key={image._id} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element -- images come from any host */}
                    <img
                      src={getImageSrc(image.url)}
                      alt={image.alt || `${property.name} image ${index + 1}`}
                      className="h-32 w-full rounded-lg object-cover"
                    />
                    {image.isPrimary && (
                      <span className="absolute top-2 left-2 rounded bg-main-gold px-2 py-1 text-xs text-primary-dark">
                        Primary
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className={card}>
            <h3 className={title}>Description</h3>
            <p className="leading-relaxed text-medium-gray">{property.description}</p>
          </div>

          {location?.coordinates?.coordinates && (
            <div className={card}>
              <h3 className={`${title} flex items-center`}>
                <FiMapPin className="mr-2 h-5 w-5" /> Map
              </h3>
              <PropertyMap property={property} className="h-56 sm:h-72 md:h-80" />
            </div>
          )}

          {property.features?.length > 0 && (
            <div className={card}>
              <h3 className={title}>Features</h3>
              <div className="flex flex-wrap gap-2">
                {property.features.map((feature) => (
                  <span
                    key={feature}
                    className="rounded-full bg-light-section-background px-3 py-1 text-sm text-secondary-dark"
                  >
                    {feature}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className={card}>
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-primary-dark">Property Info</h3>
              <div className="flex gap-2">
                <StatusBadge status={property.status} />
                {property.isFeatured && (
                  <span className="flex items-center rounded-full bg-main-gold px-2 py-0.5 text-xs font-medium text-primary-dark">
                    <FiStar className="mr-1 h-3 w-3" />
                    Featured
                  </span>
                )}
              </div>
            </div>
            <div className="space-y-3">
              <Row label="Price">
                <span className="text-lg font-bold text-gold-text">
                  {formatPrice(property.price)}
                </span>
              </Row>
              <Row label="Type">
                <span className="capitalize">{property.propertyType}</span>
              </Row>
              <Row label="Views">{property.views || 0}</Row>
            </div>
            <div className="mt-4 border-t border-gray-200 pt-4">
              <PropertyActions
                property={property}
                onDeleted={() => router.push("/admin/properties")}
              />
            </div>
          </div>

          <div className={card}>
            <h3 className={`${title} flex items-center`}>
              <FiMapPin className="mr-2 h-5 w-5" />
              Location
            </h3>
            <div className="space-y-2">
              <p className="text-primary-dark">{location.address}</p>
              <p className="text-medium-gray">
                {location.city}, {location.country}
              </p>
            </div>
          </div>

          <div className={card}>
            <h3 className={title}>Details</h3>
            <div className="space-y-3">
              <Row label="Bedrooms">{details?.bedrooms || 0}</Row>
              <Row label="Bathrooms">{details?.bathrooms || 0}</Row>
              <Row label="Area">
                {details?.area?.value || 0} {details?.area?.unit === "sqm" ? "m²" : "sq ft"}
              </Row>
              <Row label="Build Year">{details?.buildYear || "N/A"}</Row>
            </div>
          </div>

          <div className={card}>
            <h3 className={title}>Timeline</h3>
            <div className="space-y-3">
              <Row label="Listed">{formatDate(property.listedAt)}</Row>
              <Row label="Created">{formatDate(property.createdAt)}</Row>
              {property.soldAt && <Row label="Sold">{formatDate(property.soldAt)}</Row>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
