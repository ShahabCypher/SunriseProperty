"use client";

import { useState } from "react";
import Link from "next/link";
import { FiCalendar, FiChevronLeft, FiChevronRight, FiMapPin, FiSquare, FiStar, FiX } from "react-icons/fi";
import { FaBath, FaBed } from "react-icons/fa";
import type { Property } from "@sunrise/shared";
import { getImageSrc } from "@/lib/image";
import { formatDate, formatPrice } from "@/lib/format";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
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
        className="max-w-none sm:max-w-4xl w-full h-full sm:h-[90vh] p-0 gap-0 rounded-none sm:rounded-lg overflow-y-auto block"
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
    { Icon: FiSquare, value: property.details?.area?.value || 0, label: property.details?.area?.unit || "sqft" },
    { Icon: FiCalendar, value: property.details?.buildYear || "N/A", label: "Built Year" },
  ];

  return (
    <>
      <div className="sticky top-0 bg-pure-white border-b border-gray-200 px-4 sm:px-6 py-3 sm:py-4 flex justify-between items-center z-10">
        <DialogTitle className="text-lg sm:text-2xl font-bold text-primary-dark truncate pr-4">
          {property.name}
        </DialogTitle>
        <DialogDescription className="sr-only">
          {property.propertyType} in {property.location?.city}, {formatPrice(property.price)}
        </DialogDescription>
        <DialogClose
          aria-label="Close"
          className="p-1 sm:p-2 hover:bg-gray-100 rounded-full transition-colors flex-shrink-0"
        >
          <FiX className="w-5 h-5 sm:w-6 sm:h-6 text-medium-gray" />
        </DialogClose>
      </div>

      {images.length > 0 && (
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element -- images come from any host */}
          <img
            src={getImageSrc(images[imageIndex].url)}
            alt={property.name}
            className="w-full h-48 sm:h-64 md:h-80 object-cover"
          />

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Previous image"
                className="absolute left-2 sm:left-4 top-1/2 transform -translate-y-1/2 bg-overlay-white backdrop-blur-sm p-1 sm:p-2 rounded-full hover:bg-white transition-colors"
              >
                <FiChevronLeft className="w-4 h-4 sm:w-6 sm:h-6 text-primary-dark" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Next image"
                className="absolute right-2 sm:right-4 top-1/2 transform -translate-y-1/2 bg-overlay-white backdrop-blur-sm p-1 sm:p-2 rounded-full hover:bg-white transition-colors"
              >
                <FiChevronRight className="w-4 h-4 sm:w-6 sm:h-6 text-primary-dark" />
              </button>

              <div className="absolute bottom-3 sm:bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
                {images.map((image, index) => (
                  <button
                    key={image._id}
                    type="button"
                    onClick={() => setImageIndex(index)}
                    aria-label={`Show image ${index + 1}`}
                    aria-current={index === imageIndex}
                    className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full ${
                      index === imageIndex ? "bg-main-gold" : "bg-white/50"
                    }`}
                  />
                ))}
              </div>
            </>
          )}

          {property.isFeatured && (
            <div className="absolute top-3 sm:top-4 right-3 sm:right-4">
              <span className="px-2 sm:px-3 py-1 bg-main-gold text-pure-white rounded-full text-xs sm:text-sm font-medium flex items-center">
                <FiStar className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
                Featured
              </span>
            </div>
          )}
        </div>
      )}

      <div className="p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4 mb-4 sm:mb-6">
          <div className="flex-1">
            <div className="text-2xl sm:text-3xl font-bold text-main-gold mb-2">{formatPrice(property.price)}</div>
            <p className="text-medium-gray flex items-start text-sm sm:text-base">
              <FiMapPin className="w-4 h-4 sm:w-5 sm:h-5 mr-2 mt-0.5 flex-shrink-0" />
              <span className="break-words">
                {property.location?.address}, {property.location?.city}, {property.location?.country}
              </span>
            </p>
          </div>
          <span className="text-medium-gray capitalize bg-light-section-background px-3 sm:px-4 py-2 rounded-full text-sm self-start">
            {property.propertyType}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-6 mb-4 sm:mb-6">
          {stats.map(({ Icon, value, label }) => (
            <div key={label} className="bg-light-section-background p-3 sm:p-4 rounded-lg text-center">
              <Icon className="w-6 h-6 sm:w-8 sm:h-8 text-main-gold mx-auto mb-2" />
              <div className="text-lg sm:text-2xl font-bold text-primary-dark">{value}</div>
              <div className="text-medium-gray text-xs sm:text-sm">{label}</div>
            </div>
          ))}
        </div>

        {property.description && (
          <div className="mb-4 sm:mb-6">
            <h3 className="text-lg sm:text-xl font-semibold text-primary-dark mb-3">Description</h3>
            <p className="text-medium-gray leading-relaxed text-sm sm:text-base">{property.description}</p>
          </div>
        )}

        {property.features?.length > 0 && (
          <div className="mb-4 sm:mb-6">
            <h3 className="text-lg sm:text-xl font-semibold text-primary-dark mb-3">Features</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 sm:gap-3">
              {property.features.map((feature) => (
                <div key={feature} className="flex items-center">
                  <div className="w-2 h-2 bg-main-gold rounded-full mr-3 flex-shrink-0" />
                  <span className="text-medium-gray capitalize text-sm sm:text-base">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="border-t border-gray-200 pt-4 sm:pt-6 mb-4 sm:mb-6">
          <h3 className="text-lg sm:text-xl font-semibold text-primary-dark mb-3">Property Information</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 text-medium-gray text-sm sm:text-base">
            <div>
              <span className="font-medium">Status:</span>
              <span className="capitalize ml-1">{property.status}</span>
            </div>
            <div>
              <span className="font-medium">Listed:</span> {formatDate(property.createdAt)}
            </div>
          </div>
        </div>

        {property.location?.coordinates?.coordinates && (
          <div className="mb-4 sm:mb-6">
            <h3 className="text-lg sm:text-xl font-semibold text-primary-dark mb-3">Location</h3>
            <PropertyMap property={property} className="h-56 sm:h-72 md:h-80" />
          </div>
        )}

        <div className="bg-gradient-to-r from-ocean-blue to-teal-turquoise text-pure-white p-4 sm:p-6 rounded-lg mb-5 sm:mb-0">
          <h3 className="text-lg sm:text-xl font-semibold mb-2">Interested in this property?</h3>
          <p className="mb-4 text-sm sm:text-base">
            Contact our expert team to schedule a viewing or get more information.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href={contactHref(property, "Viewing request")}
              className="bg-main-gold hover:bg-dark-gold text-pure-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium text-sm sm:text-base transition-colors text-center"
            >
              Schedule Viewing
            </Link>
            <Link
              href={contactHref(property, "Information request")}
              className="bg-overlay-white text-primary-dark hover:bg-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium text-sm sm:text-base transition-colors text-center"
            >
              Request Info
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
