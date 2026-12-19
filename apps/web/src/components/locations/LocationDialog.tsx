"use client";

import Image from "next/image";
import Link from "next/link";
import { FiHome, FiStar } from "react-icons/fi";
import { IoMdClose } from "react-icons/io";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Location } from "./data";

type Props = { location: Location | null; onClose: () => void };

export function LocationDialog({ location, onClose }: Props) {
  return (
    <Dialog open={!!location} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="block h-full w-full max-w-none gap-0 overflow-y-auto rounded-none p-0 sm:h-[90vh] sm:max-w-4xl sm:rounded-lg"
      >
        {location && <LocationDetails location={location} />}
      </DialogContent>
    </Dialog>
  );
}

function LocationDetails({ location }: { location: Location }) {
  const stats = [
    { value: location.stats.averagePrice, label: "Average Price" },
    { value: location.stats.properties, label: "Properties" },
    { value: location.stats.appreciation, label: "Yearly Growth" },
    { value: location.stats.roi, label: "Expected ROI" },
  ];
  const lists = [
    { title: "Property Types Available", items: location.features, Icon: FiHome },
    { title: `Why Choose ${location.name}?`, items: location.whyChoose, Icon: FiStar },
  ];

  return (
    <>
      <div className="relative h-48 overflow-hidden bg-gradient-to-br from-ocean-blue to-teal-turquoise sm:h-64">
        <Image
          src={location.image}
          alt={location.name}
          fill
          sizes="(min-width: 640px) 56rem, 100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 z-10 bg-black/30" />
        <div className="absolute inset-0 z-20 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
        <DialogClose
          aria-label="Close"
          className="absolute top-3 right-3 z-30 rounded-full bg-overlay-white p-1 backdrop-blur-sm transition-colors hover:bg-white sm:top-4 sm:right-4 sm:p-2"
        >
          <IoMdClose className="h-5 w-5 text-primary-dark sm:h-6 sm:w-6" />
        </DialogClose>
        <div className="absolute bottom-4 left-4 z-30 text-white sm:bottom-6 sm:left-6">
          <DialogTitle className="mb-1 font-display text-2xl font-bold drop-shadow-lg sm:mb-2 sm:text-3xl lg:text-4xl">
            {location.name}
          </DialogTitle>
          <p className="text-lg text-gray-100 drop-shadow-md sm:text-xl">{location.country}</p>
          <p className="text-base text-main-gold drop-shadow-md sm:text-lg">{location.tagline}</p>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <DialogDescription className="mb-6 text-base leading-relaxed text-medium-gray sm:mb-8 sm:text-lg">
          {location.description}
        </DialogDescription>

        <div className="mb-6 grid grid-cols-2 gap-3 sm:mb-8 sm:grid-cols-4 sm:gap-4">
          {stats.map(({ value, label }) => (
            <div
              key={label}
              className="rounded-lg bg-light-section-background p-3 text-center sm:p-4"
            >
              <div className="text-lg font-bold text-gold-text sm:text-2xl">{value}</div>
              <div className="text-xs text-medium-gray sm:text-sm">{label}</div>
            </div>
          ))}
        </div>

        {lists.map(({ title, items, Icon }) => (
          <div key={title} className="mb-6 sm:mb-8">
            <h3 className="mb-3 text-lg font-semibold text-primary-dark sm:mb-4 sm:text-2xl">
              {title}
            </h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 sm:gap-3">
              {items.map((item) => (
                <div key={item} className="flex items-center">
                  <Icon className="mr-2 h-4 w-4 flex-shrink-0 text-main-gold sm:mr-3 sm:h-5 sm:w-5" />
                  <span className="text-sm text-medium-gray sm:text-base">{item}</span>
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="rounded-lg bg-gradient-to-r from-ocean-blue to-teal-turquoise p-4 text-pure-white sm:p-6">
          <h3 className="mb-2 text-lg font-semibold sm:text-xl">
            Ready to Invest in {location.name}?
          </h3>
          <p className="mb-4 text-sm sm:text-base">
            Explore our exclusive property portfolio in this premium location.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/properties?city=${encodeURIComponent(location.name)}`}
              className="rounded-lg bg-main-gold px-4 py-2 text-center text-sm font-medium text-primary-dark transition-colors hover:bg-light-gold sm:px-6 sm:py-3 sm:text-base"
            >
              View Properties
            </Link>
            <Link
              href="/contact"
              className="rounded-lg bg-overlay-white px-4 py-2 text-center text-sm font-medium text-primary-dark transition-colors hover:bg-white sm:px-6 sm:py-3 sm:text-base"
            >
              Schedule Consultation
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
