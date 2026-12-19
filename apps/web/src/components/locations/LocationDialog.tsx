"use client";

import Image from "next/image";
import Link from "next/link";
import { FiHome, FiStar } from "react-icons/fi";
import { IoMdClose } from "react-icons/io";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import type { Location } from "./data";

type Props = { location: Location | null; onClose: () => void };

export function LocationDialog({ location, onClose }: Props) {
  return (
    <Dialog open={!!location} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        showCloseButton={false}
        className="max-w-none sm:max-w-4xl w-full h-full sm:h-[90vh] p-0 gap-0 rounded-none sm:rounded-lg overflow-y-auto block"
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
      <div className="relative h-48 sm:h-64 bg-gradient-to-br from-ocean-blue to-teal-turquoise overflow-hidden">
        <Image src={location.image} alt={location.name} fill sizes="(min-width: 640px) 56rem, 100vw" className="object-cover" />
        <div className="absolute inset-0 bg-black/30 z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-20" />
        <DialogClose
          aria-label="Close"
          className="absolute top-3 sm:top-4 right-3 sm:right-4 bg-overlay-white backdrop-blur-sm p-1 sm:p-2 rounded-full hover:bg-white transition-colors z-30"
        >
          <IoMdClose className="w-5 h-5 sm:w-6 sm:h-6 text-primary-dark" />
        </DialogClose>
        <div className="absolute bottom-4 sm:bottom-6 left-4 sm:left-6 text-white z-30">
          <DialogTitle className="text-2xl sm:text-3xl lg:text-4xl font-bold font-display mb-1 sm:mb-2 drop-shadow-lg">
            {location.name}
          </DialogTitle>
          <p className="text-lg sm:text-xl text-gray-100 drop-shadow-md">{location.country}</p>
          <p className="text-base sm:text-lg text-main-gold drop-shadow-md">{location.tagline}</p>
        </div>
      </div>

      <div className="p-4 sm:p-6">
        <DialogDescription className="mb-6 sm:mb-8 text-medium-gray text-base sm:text-lg leading-relaxed">
          {location.description}
        </DialogDescription>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          {stats.map(({ value, label }) => (
            <div key={label} className="bg-light-section-background p-3 sm:p-4 rounded-lg text-center">
              <div className="text-lg sm:text-2xl font-bold text-main-gold">{value}</div>
              <div className="text-medium-gray text-xs sm:text-sm">{label}</div>
            </div>
          ))}
        </div>

        {lists.map(({ title, items, Icon }) => (
          <div key={title} className="mb-6 sm:mb-8">
            <h3 className="text-lg sm:text-2xl font-semibold text-primary-dark mb-3 sm:mb-4">{title}</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-3">
              {items.map((item) => (
                <div key={item} className="flex items-center">
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-main-gold mr-2 sm:mr-3 flex-shrink-0" />
                  <span className="text-medium-gray text-sm sm:text-base">{item}</span>
                </div>
              ))}
            </div>
          </div>
        ))}

        <div className="bg-gradient-to-r from-ocean-blue to-teal-turquoise text-pure-white p-4 sm:p-6 rounded-lg">
          <h3 className="text-lg sm:text-xl font-semibold mb-2">Ready to Invest in {location.name}?</h3>
          <p className="mb-4 text-sm sm:text-base">Explore our exclusive property portfolio in this premium location.</p>
          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href={`/properties?city=${encodeURIComponent(location.name)}`}
              className="bg-main-gold hover:bg-dark-gold text-pure-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium text-sm sm:text-base transition-colors text-center"
            >
              View Properties
            </Link>
            <Link
              href="/contact"
              className="bg-overlay-white text-primary-dark hover:bg-white px-4 sm:px-6 py-2 sm:py-3 rounded-lg font-medium text-sm sm:text-base transition-colors text-center"
            >
              Schedule Consultation
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
