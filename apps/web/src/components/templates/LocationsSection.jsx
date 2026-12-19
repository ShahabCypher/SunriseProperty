import { motion } from "motion/react";

import CityCard from "components/modules/CityCard";

const LocationsSection = () => {
  return (
    <motion.section
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeIn" }}
      viewport={{ once: true }}
      className="w-full bg-primary-dark py-12 sm:py-16 lg:py-20 xl:py-24"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-4xl mx-auto">
          <div className="text-sm sm:text-base lg:text-lg text-light-gray tracking-wider sm:tracking-widest uppercase font-medium">
            Prime Destinations
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-semibold font-[Playfair_Display] text-coastal-tint mt-4 sm:mt-6 lg:mt-8">
            Luxury{" "}
            <span className="bg-gradient-to-r from-light-gold to-dark-gold text-transparent bg-clip-text">
              Coastal
            </span>{" "}
            Markets
          </h2>

          <p className="text-sm sm:text-base lg:text-lg text-light-gray font-serif mt-4 sm:mt-6 lg:mt-8 max-w-2xl mx-auto leading-relaxed">
            Explore the world's most prestigious waterfront communities where
            luxury meets lifestyle
          </p>
        </div>

        <div className="mt-8 sm:mt-12 lg:mt-16">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 sm:gap-8 lg:gap-10 max-w-7xl mx-auto">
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
            <div className="md:col-span-2 xl:col-span-1 flex justify-center">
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
};

export default LocationsSection;
