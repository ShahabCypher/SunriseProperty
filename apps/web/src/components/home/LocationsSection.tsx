import * as motion from "motion/react-client";

import { CityCard } from "./CityCard";

export function LocationsSection() {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeIn" }}
      viewport={{ once: true }}
      className="w-full bg-primary-dark py-12 sm:py-16 lg:py-20 xl:py-24"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center">
          <div className="text-sm font-medium tracking-wider text-light-gray uppercase sm:text-base sm:tracking-widest lg:text-lg">
            Prime Destinations
          </div>

          <h2 className="mt-4 font-display text-3xl font-semibold text-coastal-tint sm:mt-6 sm:text-4xl md:text-5xl lg:mt-8 lg:text-6xl">
            Luxury{" "}
            <span className="bg-gradient-to-r from-light-gold to-dark-gold bg-clip-text text-transparent">
              Coastal
            </span>{" "}
            Markets
          </h2>

          <p className="mx-auto mt-4 max-w-2xl font-serif text-sm leading-relaxed text-light-gray sm:mt-6 sm:text-base lg:mt-8 lg:text-lg">
            Explore the world&apos;s most prestigious waterfront communities where luxury meets
            lifestyle
          </p>
        </div>

        <div className="mt-8 sm:mt-12 lg:mt-16">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 sm:gap-8 md:grid-cols-2 lg:gap-10 xl:grid-cols-3">
            <CityCard
              city="Dubai"
              emoji="🏝️"
              description="Palm Jumeirah villas, Marina towers and Downtown penthouses in a tax-free, year-round sunshine market."
            />
            <CityCard
              city="Los Angeles"
              emoji="🌴"
              description="Malibu beach houses, Beverly Hills estates and Hollywood Hills views along the Pacific coast."
            />
            <div className="flex justify-center md:col-span-2 xl:col-span-1">
              <CityCard
                city="Miami"
                emoji="🏖️"
                description="South Beach oceanfront condos, Brickell high-rises and Key Biscayne island homes in a tropical setting."
              />
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
