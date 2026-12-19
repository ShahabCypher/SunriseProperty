import Link from "next/link";
import * as motion from "motion/react-client";

type Props = { city: string; emoji: string; description: string };

export function CityCard({ city, emoji, description }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeIn" }}
      viewport={{ once: true }}
      className="mx-auto w-full max-w-sm"
    >
      <Link
        href={`/properties?city=${encodeURIComponent(city)}`}
        className="city-card select-none hover:shadow-[0_0_40px_#d4af3760] focus-visible:ring-2 focus-visible:ring-main-gold focus-visible:outline-none"
      >
        <div
          className="mb-4 text-3xl font-bold sm:mb-6 sm:text-4xl lg:mb-8 lg:text-5xl"
          aria-hidden="true"
        >
          {emoji}
        </div>

        <h3 className="mb-4 font-display text-xl text-light-gold sm:mb-6 sm:text-2xl lg:mb-8 lg:text-3xl">
          {city}
        </h3>

        <p className="px-2 text-sm leading-relaxed text-gray-300 sm:text-base">{description}</p>

        <span className="mt-6 text-sm font-semibold text-main-gold">View properties →</span>
      </Link>
    </motion.div>
  );
}
