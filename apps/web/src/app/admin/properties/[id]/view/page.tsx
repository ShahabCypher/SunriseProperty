"use client";

import { use } from "react";
import Link from "next/link";
import { FiEdit, FiMapPin, FiStar } from "react-icons/fi";
import { formatPrice } from "@/lib/format";
import { getImageSrc } from "@/lib/image";
import { useProperty } from "@/queries/properties";
import { AdminLoadingState } from "@/components/admin/AdminLoadingState";
import { PageHeading } from "@/components/admin/PageHeading";
import { PropertyNotFound } from "@/components/admin/PropertyNotFound";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { PropertyMap } from "@/components/properties/PropertyMapLazy";

const card = "bg-pure-white rounded-lg shadow-md border border-gray-200 p-6";
const title = "text-lg font-semibold text-primary-dark mb-4";
const date = (value: string) => new Date(value).toLocaleDateString();

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-medium-gray">{label}</span>
      <span className="text-primary-dark text-right">{children}</span>
    </div>
  );
}

export default function AdminPropertyView({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: property, isPending } = useProperty(id);

  if (isPending) return <AdminLoadingState message="Loading property..." />;
  if (!property) return <PropertyNotFound />;

  const { details, location } = property;

  return (
    <div className="space-y-6">
      <PageHeading title={property.name} subtitle="Property Details">
        <Link
          href={`/admin/properties/${id}/edit`}
          className="flex items-center shrink-0 px-4 py-2 bg-main-gold text-pure-white rounded-lg hover:bg-dark-gold transition-colors"
        >
          <FiEdit className="w-4 h-4 mr-2" />
          Edit Property
        </Link>
      </PageHeading>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {property.images?.length > 0 && (
            <div className={card}>
              <h3 className={title}>Images</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {property.images.map((image, index) => (
                  <div key={image._id} className="relative">
                    {/* eslint-disable-next-line @next/next/no-img-element -- images come from any host */}
                    <img
                      src={getImageSrc(image.url)}
                      alt={image.alt || `${property.name} image ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                    {image.isPrimary && (
                      <span className="absolute top-2 left-2 bg-main-gold text-pure-white px-2 py-1 rounded text-xs">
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
            <p className="text-medium-gray leading-relaxed">{property.description}</p>
          </div>

          {location?.coordinates?.coordinates && (
            <div className={card}>
              <h3 className={`${title} flex items-center`}>
                <FiMapPin className="w-5 h-5 mr-2" /> Map
              </h3>
              <PropertyMap property={property} className="h-56 sm:h-72 md:h-80" />
            </div>
          )}

          {property.features?.length > 0 && (
            <div className={card}>
              <h3 className={title}>Features</h3>
              <div className="flex flex-wrap gap-2">
                {property.features.map((feature) => (
                  <span key={feature} className="px-3 py-1 bg-light-section-background text-secondary-dark rounded-full text-sm">
                    {feature}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className={card}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-primary-dark">Property Info</h3>
              <div className="flex gap-2">
                <StatusBadge status={property.status} />
                {property.isFeatured && (
                  <span className="px-2 py-0.5 bg-main-gold text-pure-white rounded-full text-xs font-medium flex items-center">
                    <FiStar className="w-3 h-3 mr-1" />
                    Featured
                  </span>
                )}
              </div>
            </div>
            <div className="space-y-3">
              <Row label="Price">
                <span className="font-bold text-main-gold text-lg">{formatPrice(property.price)}</span>
              </Row>
              <Row label="Type">
                <span className="capitalize">{property.propertyType}</span>
              </Row>
              <Row label="Views">{property.views || 0}</Row>
            </div>
          </div>

          <div className={card}>
            <h3 className={`${title} flex items-center`}>
              <FiMapPin className="w-5 h-5 mr-2" />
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
              <Row label="Listed">{date(property.listedAt)}</Row>
              <Row label="Created">{date(property.createdAt)}</Row>
              {property.soldAt && <Row label="Sold">{date(property.soldAt)}</Row>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
