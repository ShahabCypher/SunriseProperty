"use client";

import { FiHome, FiMapPin, FiSquare, FiStar } from "react-icons/fi";
import { FaBath, FaBed } from "react-icons/fa";
import { motion } from "motion/react";
import type { Property } from "@sunrise/shared";
import { getImageSrc } from "@/lib/image";
import { formatPrice, primaryImage } from "@/lib/format";
import { clickableProps } from "@/lib/a11y";

type Props = { property: Property; viewMode?: "grid" | "list"; onClick: () => void };

export function PropertyCard({ property, viewMode = "grid", onClick }: Props) {
  const image = primaryImage(property);

  if (viewMode === "list") {
    return (
      <div
        className="flex cursor-pointer flex-col overflow-hidden rounded-lg border border-gray-200 bg-pure-white shadow-md transition-all duration-200 hover:shadow-lg focus-visible:ring-2 focus-visible:ring-main-gold focus-visible:ring-offset-2 focus-visible:outline-none sm:flex-row"
        aria-label={`View ${property.name}`}
        {...clickableProps(onClick)}
      >
        <div className="h-48 w-full flex-shrink-0 sm:w-80">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element -- images come from any host
            <img
              src={getImageSrc(image.url)}
              alt={property.name}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-light-section-background">
              <FiHome className="h-8 w-8 text-medium-gray sm:h-12 sm:w-12" />
            </div>
          )}
        </div>

        <div className="flex-1 p-4 sm:p-6">
          <div className="mb-3 flex flex-col sm:mb-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex-1">
              <h3 className="mb-2 text-lg font-semibold text-primary-dark sm:text-xl">
                {property.name}
              </h3>
              <p className="mb-2 flex items-center text-sm text-medium-gray sm:text-base">
                <FiMapPin className="mr-1 h-3 w-3 sm:h-4 sm:w-4" />
                {property.location?.city}, {property.location?.country}
              </p>
            </div>
            {property.isFeatured && (
              <span className="mt-2 flex items-center self-start rounded-full bg-main-gold px-2 py-1 text-xs font-medium text-primary-dark sm:mt-0 sm:px-3 sm:text-sm">
                <FiStar className="mr-1 h-3 w-3 sm:h-4 sm:w-4" />
                Featured
              </span>
            )}
          </div>

          <div className="mb-3 grid grid-cols-3 gap-2 text-xs text-medium-gray sm:mb-4 sm:gap-4 sm:text-sm">
            <div className="flex items-center">
              <FaBed className="mr-1 h-3 w-3 sm:mr-2 sm:h-4 sm:w-4" />
              <span>{property.details?.bedrooms || 0} beds</span>
            </div>
            <div className="flex items-center">
              <FaBath className="mr-1 h-3 w-3 sm:mr-2 sm:h-4 sm:w-4" />
              <span>{property.details?.bathrooms || 0} baths</span>
            </div>
            <div className="flex items-center">
              <FiSquare className="mr-1 h-3 w-3 sm:mr-2 sm:h-4 sm:w-4" />
              <span className="truncate">
                {property.details?.area?.value || 0} {property.details?.area?.unit}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-lg font-bold text-gold-text sm:text-2xl">
              {formatPrice(property.price)}
            </span>
            <span className="self-start rounded-full bg-light-section-background px-2 py-1 text-xs text-medium-gray capitalize sm:px-3 sm:text-sm">
              {property.propertyType}
            </span>
          </div>

          {property.description && (
            <p className="mt-3 line-clamp-2 text-xs text-medium-gray sm:text-sm">
              {property.description}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeIn" }}
      viewport={{ once: true }}
      className="transform cursor-pointer rounded-2xl bg-white shadow-[0_0_10px_rgba(0,0,0,0.1)] transition-all duration-300 ease-in-out hover:-translate-y-2 hover:shadow-[0_0_30px_5px_rgba(0,0,0,0.2)] focus-visible:ring-2 focus-visible:ring-main-gold focus-visible:ring-offset-2 focus-visible:outline-none"
      aria-label={`View ${property.name}`}
      {...clickableProps(onClick)}
    >
      <div className="relative h-48 sm:h-56 md:h-64">
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element -- images come from any host
          <img
            src={getImageSrc(image.url)}
            alt={property.name}
            loading="lazy"
            className="h-full w-full rounded-t-2xl object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-t-2xl bg-light-section-background">
            <FiHome className="h-8 w-8 text-medium-gray sm:h-12 sm:w-12" />
          </div>
        )}

        {property.isFeatured && (
          <div className="absolute top-3 right-3">
            <span className="flex items-center rounded-full bg-main-gold px-2 py-1 text-xs font-medium text-primary-dark">
              <FiStar className="mr-1 h-3 w-3" />
              Featured
            </span>
          </div>
        )}
      </div>

      <div className="p-4 sm:p-6 lg:p-8">
        <div className="bg-gradient-to-r from-dark-gold to-gold-text bg-clip-text text-xl font-bold tracking-wide text-transparent sm:text-2xl lg:text-3xl">
          {formatPrice(property.price)}
        </div>
        <div className="mt-3 line-clamp-1 font-display text-lg font-semibold tracking-wider text-primary-dark sm:mt-4 sm:text-xl">
          {property.name}
        </div>
        <div className="mt-2 flex items-center text-sm tracking-wider text-medium-gray sm:mt-4 sm:text-base">
          <FiMapPin className="mr-1 h-4 w-4 text-main-gold" />
          {property.location?.city}, {property.location?.country}
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-light-gold/30 pt-4 text-xs text-medium-gray sm:mt-6 sm:gap-4 sm:pt-6 sm:text-sm">
          <div className="flex items-center">
            <FaBed className="mr-1 h-3 w-3 text-main-gold" />
            <span>{property.details?.bedrooms || 0} beds</span>
          </div>
          <div className="flex items-center">
            <FaBath className="mr-1 h-3 w-3 text-main-gold" />
            <span>{property.details?.bathrooms || 0} baths</span>
          </div>
          <div className="flex items-center">
            <FiSquare className="mr-1 h-3 w-3 text-main-gold" />
            <span>
              {property.details?.area?.value || 0} {property.details?.area?.unit}
            </span>
          </div>
          <div className="flex items-center text-medium-gray">
            <span className="capitalize">{property.propertyType}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
