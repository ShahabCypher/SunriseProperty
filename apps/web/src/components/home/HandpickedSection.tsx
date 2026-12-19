"use client";

import { useState } from "react";
import { motion } from "motion/react";
import type { Property } from "@sunrise/shared";
import { cn } from "cn";
import { PropertyCard } from "@/components/properties/PropertyCard";
import { PropertyDialog } from "@/components/properties/PropertyDialog";

// The third card spans both columns on medium screens so the row stays balanced
const cellClass = ["", "", "md:col-span-2 xl:col-span-1 flex justify-center"];

export function HandpickedSection({ properties }: { properties: Property[] }) {
  const [selected, setSelected] = useState<Property | null>(null);

  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeIn" }}
      viewport={{ once: true }}
      className="w-full bg-light-blue-tint py-12 sm:py-16 lg:py-20 xl:py-24"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-4xl mx-auto">
          <div className="text-sm sm:text-base lg:text-lg text-medium-gray tracking-wider sm:tracking-widest uppercase font-medium">
            Handpicked Collection
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold font-display text-primary-dark mt-4 sm:mt-6 lg:mt-8">
            Featured{" "}
            <span className="bg-gradient-to-r from-light-gold to-dark-gold text-transparent bg-clip-text">
              Luxury
            </span>{" "}
            Properties
          </h2>

          <p className="text-sm sm:text-base lg:text-lg text-medium-gray font-serif mt-4 sm:mt-6 lg:mt-8 max-w-2xl mx-auto leading-relaxed">
            Discover our curated selection of the most prestigious waterfront properties in the world&apos;s
            most desirable coastal destinations
          </p>
        </div>

        <div className="mt-8 sm:mt-12 lg:mt-16">
          {properties.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-8 lg:gap-10 max-w-7xl mx-auto">
              {properties.slice(0, 3).map((property, index) => (
                <div
                  key={property._id}
                  className={cn("animate-slide-up *:min-w-[100%] *:min-h-[100%]", cellClass[index])}
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <PropertyCard property={property} onClick={() => setSelected(property)} />
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-medium-gray text-lg">No featured properties available right now.</p>
            </div>
          )}
        </div>
      </div>

      <PropertyDialog property={selected} onClose={() => setSelected(null)} />
    </motion.section>
  );
}
