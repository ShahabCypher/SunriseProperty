import { Link } from "react-router-dom";
import { motion } from "motion/react";

const CityCard = ({ city, emoji, description }) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeIn" }}
      viewport={{ once: true }}
      className="w-full max-w-sm mx-auto"
    >
      <Link
        to={`/properties?city=${encodeURIComponent(city)}`}
        className="city-card select-none hover:shadow-[0_0_40px_#d4af3760] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-main-gold"
      >
        <div className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6 lg:mb-8" aria-hidden="true">
          {emoji}
        </div>

        <h3 className="text-xl sm:text-2xl lg:text-3xl font-[Playfair_Display] text-light-gold mb-4 sm:mb-6 lg:mb-8">
          {city}
        </h3>

        <p className="text-sm sm:text-base text-gray-300 leading-relaxed px-2">
          {description}
        </p>

        <span className="mt-6 text-sm font-semibold text-main-gold">
          View properties →
        </span>
      </Link>
    </motion.div>
  );
};

export default CityCard;
