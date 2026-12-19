import Link from "next/link";
import { MdOutlineMail, MdOutlineSmartphone } from "react-icons/md";
import { CiGlobe } from "react-icons/ci";
import * as motion from "motion/react-client";

const MARKETS = [
  { city: "Dubai", label: "🏝️ Dubai Properties" },
  { city: "Los Angeles", label: "🌴 Los Angeles Properties" },
  { city: "Miami", label: "🏖️ Miami Properties" },
];

const headingClass = "text-main-gold text-2xl font-display font-medium";

export function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeIn" }}
      viewport={{ once: true }}
      className="bg-primary-dark pt-16 pb-10"
    >
      <div className="container mx-auto grid gap-12 px-6 sm:px-8 md:grid-cols-3">
        <div>
          <h2 className={headingClass}>Sunrise Property</h2>
          <p className="mt-5 max-w-sm text-gray-300">
            Your gateway to the world&apos;s most exclusive coastal properties. We specialize in
            luxury real estate across Dubai, Los Angeles, and Miami&apos;s most prestigious
            waterfront communities.
          </p>
          <p className="mt-5 font-display text-lg text-main-gold">
            🏆 Luxury Real Estate Excellence Award 2024
          </p>
        </div>

        <nav aria-label="Luxury markets">
          <h2 className={headingClass}>Luxury Markets</h2>
          <ul className="mt-5 flex flex-col gap-2">
            {MARKETS.map(({ city, label }) => (
              <li key={city}>
                <Link
                  href={`/properties?city=${encodeURIComponent(city)}`}
                  className="inline-block text-gray-300 transition-all duration-300 hover:translate-x-2 hover:text-main-gold"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className={headingClass}>Connect With Us</h2>
          <ul className="mt-5 flex flex-col gap-3 text-gray-300">
            <li>
              <a
                href="mailto:contact@sunriseproperty.com"
                className="inline-flex items-center gap-2 break-all transition-colors hover:text-main-gold"
              >
                <MdOutlineMail className="flex-shrink-0 text-xl" aria-hidden="true" />
                contact@sunriseproperty.com
              </a>
            </li>
            <li>
              <a
                href="tel:+15550001111"
                className="inline-flex items-center gap-2 transition-colors hover:text-main-gold"
              >
                <MdOutlineSmartphone className="flex-shrink-0 text-xl" aria-hidden="true" />
                +1 555-000-1111
              </a>
            </li>
            <li className="inline-flex items-center gap-2">
              <CiGlobe className="flex-shrink-0 text-xl" aria-hidden="true" />
              Available 24/7 Worldwide
            </li>
          </ul>
          <Link
            href="/contact"
            className="mt-6 inline-block rounded-full border border-main-gold/60 px-5 py-2 text-main-gold transition-colors hover:bg-main-gold hover:text-primary-dark"
          >
            Send us a message
          </Link>
        </div>
      </div>

      <p className="container mx-auto mt-12 border-t border-white/10 px-6 pt-6 text-sm text-gray-400 sm:px-8">
        © {new Date().getFullYear()} Sunrise Property. All rights reserved.
      </p>
    </motion.footer>
  );
}
