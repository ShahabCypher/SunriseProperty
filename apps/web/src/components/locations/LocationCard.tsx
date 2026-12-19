"use client";

import Image from "next/image";
import { motion } from "motion/react";
import { clickableProps } from "@/lib/a11y";
import type { Location } from "./data";

export function LocationCard({ location, onClick }: { location: Location; onClick: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeIn" }}
      viewport={{ once: true }}
      className="group relative transform cursor-pointer overflow-hidden rounded-xl transition-all duration-300 hover:scale-[1.02] focus-visible:ring-2 focus-visible:ring-main-gold focus-visible:ring-offset-2 focus-visible:outline-none"
      aria-label={`About ${location.name}`}
      {...clickableProps(onClick)}
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-ocean-blue to-teal-turquoise">
        <Image
          src={location.image}
          alt={location.name}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/30 transition-all duration-300 group-hover:bg-black/20" />
        <div className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-3 text-white sm:p-4 lg:p-6">
          <h3 className="mb-1 font-display text-lg font-bold drop-shadow-lg sm:mb-2 sm:text-xl lg:text-2xl">
            {location.name}
          </h3>
          <p className="mb-2 text-sm text-gray-100 drop-shadow-md sm:mb-3 sm:text-base">
            {location.tagline}
          </p>
          <div className="grid grid-cols-2 gap-2 text-xs drop-shadow-md sm:gap-4 sm:text-sm">
            <div>
              <span className="text-main-gold">Avg. Price:</span> {location.stats.averagePrice}
            </div>
            <div>
              <span className="text-main-gold">Properties:</span> {location.stats.properties}
            </div>
            <div>
              <span className="text-main-gold">Appreciation:</span> {location.stats.appreciation}
            </div>
            <div>
              <span className="text-main-gold">ROI:</span> {location.stats.roi}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
