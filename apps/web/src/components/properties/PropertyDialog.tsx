"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FiCalendar,
  FiChevronLeft,
  FiChevronRight,
  FiMapPin,
  FiSquare,
  FiStar,
  FiX,
} from "react-icons/fi";
import { FaBath, FaBed } from "react-icons/fa";
import type { Property } from "@sunrise/shared";
import { getImageSrc } from "@/lib/image";
import { formatDate, formatPrice } from "@/lib/format";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { PropertyMap } from "./PropertyMapLazy";

type Props = { property: Property | null; onClose: () => void };

// The contact form picks these up to prefill the subject and link the inquiry to the listing
const contactHref = (property: Property, prefix: string) =>
  `/contact?${new URLSearchParams({
    subject: `${prefix}: ${property.name}`,
    propertyId: property._id,
    propertyName: property.name,
  })}`;

export function PropertyDialog({ property, onClose }: Props) {
  return (
    <Dialog open={!!property} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="block h-full w-full max-w-none gap-0 overflow-y-auto rounded-none p-0 sm:h-[90vh] sm:max-w-4xl sm:rounded-lg"
      >
        {/* key resets the gallery position for each property */}
        {property && <PropertyDetails key={property._id} property={property} />}
      </DialogContent>
    </Dialog>
  );
}

function PropertyDetails({ property }: { property: Property }) {
  const [imageIndex, setImageIndex] = useState(0);
  const images = property.images ?? [];
  const step = (delta: number) => setImageIndex((i) => (i + delta + images.length) % images.length);

  const stats = [
    { Icon: FaBed, value: property.details?.bedrooms || 0, label: "Bedrooms" },
    { Icon: FaBath, value: property.details?.bathrooms || 0, label: "Bathrooms" },
    {
      Icon: FiSquare,
      value: property.details?.area?.value || 0,
      label: property.details?.area?.unit || "sqft",
    },
    { Icon: FiCalendar, value: property.details?.buildYear || "N/A", label: "Built Year" },
  ];

  return (
    <>
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-200 bg-pure-white px-4 py-3 sm:px-6 sm:py-4">
        <DialogTitle className="truncate pr-4 text-lg font-bold text-primary-dark sm:text-2xl">
          {property.name}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {property.propertyType} in {property.location?.city}, {formatPrice(property.price)}
        </DialogDescription>
        <DialogClose
          aria-label="Close"
          className="flex-shrink-0 rounded-full p-1 transition-colors hover:bg-gray-100 sm:p-2"
        >
          <FiX className="h-5 w-5 text-medium-gray sm:h-6 sm:w-6" />
        </DialogClose>
      </div>

      {images.length > 0 && (
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element -- images come from any host */}
          <img
            src={getImageSrc(images[imageIndex].url)}
            alt={property.name}
            className="h-48 w-full object-cover sm:h-64 md:h-80"
          />

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous image"
                className="absolute top-1/2 left-2 -translate-y-1/2 transform rounded-full bg-overlay-white p-1 backdrop-blur-sm transition-colors hover:bg-white sm:left-4 sm:p-2"
              >
                <FiChevronLeft className="h-4 w-4 text-primary-dark sm:h-6 sm:w-6" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next image"
                className="absolute top-1/2 right-2 -translate-y-1/2 transform rounded-full bg-overlay-white p-1 backdrop-blur-sm transition-colors hover:bg-white sm:right-4 sm:p-2"
              >
                <FiChevronRight className="h-4 w-4 text-primary-dark sm:h-6 sm:w-6" />
              </button>

              <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 transform space-x-2 sm:bottom-4">
                {images.map((image, index) => (
                  <button
                    key={image._id}
                    type="button"
                    onClick={() => setImageIndex(index)}
                    aria-label={`Show image ${index + 1}`}
                    aria-current={index === imageIndex}
                    className={`h-2 w-2 rounded-full sm:h-3 sm:w-3 ${
                      index === imageIndex ? "bg-main-gold" : "bg-white/50"
                    }`}
                  />
                ))}
              </div>
            </>
          )}

          {property.isFeatured && (
            <div className="absolute top-3 right-3 sm:top-4 sm:right-4">
              <span className="flex items-center rounded-full bg-main-gold px-2 py-1 text-xs font-medium text-primary-dark sm:px-3 sm:text-sm">
                <FiStar className="mr-1 h-3 w-3 sm:h-4 sm:w-4" />
                Featured
              </span>
            </div>
          )}
        </div>
      )}

      <div className="p-4 sm:p-6">
        <div className="mb-4 flex flex-col gap-4 sm:mb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex-1">
            <div className="mb-2 text-2xl font-bold text-gold-text sm:text-3xl">
              {formatPrice(property.price)}
            </div>
            <p className="flex items-start text-sm text-medium-gray sm:text-base">
              <FiMapPin className="mt-0.5 mr-2 h-4 w-4 flex-shrink-0 sm:h-5 sm:w-5" />
              <span className="break-words">
                {property.location?.address}, {property.location?.city},{" "}
                {property.location?.country}
              </span>
            </p>
          </div>
          <span className="self-start rounded-full bg-light-section-background px-3 py-2 text-sm text-medium-gray capitalize sm:px-4">
            {property.propertyType}
          </span>
        </div>

        <div className="mb-4 grid grid-cols-2 gap-3 sm:mb-6 sm:grid-cols-4 sm:gap-6">
          {stats.map(({ Icon, value, label }) => (
            <div
              key={label}
              className="rounded-lg bg-light-section-background p-3 text-center sm:p-4"
            >
              <Icon className="mx-auto mb-2 h-6 w-6 text-main-gold sm:h-8 sm:w-8" />
              <div className="text-lg font-bold text-primary-dark sm:text-2xl">{value}</div>
              <div className="text-xs text-medium-gray sm:text-sm">{label}</div>
            </div>
          ))}
        </div>

        {property.description && (
          <div className="mb-4 sm:mb-6">
            <h3 className="mb-3 text-lg font-semibold text-primary-dark sm:text-xl">Description</h3>
            <p className="text-sm leading-relaxed text-medium-gray sm:text-base">
              {property.description}
            </p>
          </div>
        )}

        {property.features?.length > 0 && (
          <div className="mb-4 sm:mb-6">
            <h3 className="mb-3 text-lg font-semibold text-primary-dark sm:text-xl">Features</h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3 md:grid-cols-3">
              {property.features.map((feature) => (
                <div key={feature} className="flex items-center">
                  <div className="mr-3 h-2 w-2 flex-shrink-0 rounded-full bg-main-gold" />
                  <span className="text-sm text-medium-gray capitalize sm:text-base">
                    {feature}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mb-4 border-t border-gray-200 pt-4 sm:mb-6 sm:pt-6">
          <h3 className="mb-3 text-lg font-semibold text-primary-dark sm:text-xl">
            Property Information
          </h3>
          <div className="grid grid-cols-1 gap-3 text-sm text-medium-gray sm:grid-cols-2 sm:gap-4 sm:text-base">
            <div>
              <span className="font-medium">Status:</span>
              <span className="ml-1 capitalize">{property.status}</span>
            </div>
            <div>
              <span className="font-medium">Listed:</span> {formatDate(property.createdAt)}
            </div>
          </div>
        </div>

        {property.location?.coordinates?.coordinates && (
          <div className="mb-4 sm:mb-6">
            <h3 className="mb-3 text-lg font-semibold text-primary-dark sm:text-xl">Location</h3>
            <PropertyMap property={property} className="h-56 sm:h-72 md:h-80" />
          </div>
        )}

        <div className="mb-5 rounded-lg bg-gradient-to-r from-ocean-blue to-teal-turquoise p-4 text-pure-white sm:mb-0 sm:p-6">
          <h3 className="mb-2 text-lg font-semibold sm:text-xl">Interested in this property?</h3>
          <p className="mb-4 text-sm sm:text-base">
            Contact our expert team to schedule a viewing or get more information.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href={contactHref(property, "Viewing request")}
              className="rounded-lg bg-main-gold px-4 py-2 text-center text-sm font-medium text-primary-dark transition-colors hover:bg-light-gold sm:px-6 sm:py-3 sm:text-base"
            >
              Schedule Viewing
            </Link>
            <Link
              href={contactHref(property, "Information request")}
              className="rounded-lg bg-overlay-white px-4 py-2 text-center text-sm font-medium text-primary-dark transition-colors hover:bg-white sm:px-6 sm:py-3 sm:text-base"
            >
              Request Info
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
