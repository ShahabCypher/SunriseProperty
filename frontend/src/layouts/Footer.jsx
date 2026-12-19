import { Link } from "react-router-dom";
import { MdOutlineMail, MdOutlineSmartphone } from "react-icons/md";
import { CiGlobe } from "react-icons/ci";
import { motion } from "motion/react";

const MARKETS = [
  { city: "Dubai", label: "🏝️ Dubai Properties" },
  { city: "Los Angeles", label: "🌴 Los Angeles Properties" },
  { city: "Miami", label: "🏖️ Miami Properties" },
];

const headingClass =
  "text-main-gold text-2xl font-[Playfair_Display] font-[500]";

const Footer = () => {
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
          <p className="text-gray-300 mt-5 max-w-sm">
            Your gateway to the world's most exclusive coastal properties. We
            specialize in luxury real estate across Dubai, Los Angeles, and
            Miami's most prestigious waterfront communities.
          </p>
          <p className="text-main-gold font-[Playfair_Display] text-lg mt-5">
            🏆 Luxury Real Estate Excellence Award 2024
          </p>
        </div>

        <nav aria-label="Luxury markets">
          <h2 className={headingClass}>Luxury Markets</h2>
          <ul className="mt-5 flex flex-col gap-2">
            {MARKETS.map(({ city, label }) => (
              <li key={city}>
                <Link
                  to={`/properties?city=${encodeURIComponent(city)}`}
                  className="inline-block text-gray-300 hover:text-main-gold hover:translate-x-2 transition-all duration-300"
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
                className="inline-flex items-center gap-2 hover:text-main-gold transition-colors break-all"
              >
                <MdOutlineMail className="text-xl flex-shrink-0" aria-hidden="true" />
                contact@sunriseproperty.com
              </a>
            </li>
            <li>
              <a
                href="tel:+15550001111"
                className="inline-flex items-center gap-2 hover:text-main-gold transition-colors"
              >
                <MdOutlineSmartphone className="text-xl flex-shrink-0" aria-hidden="true" />
                +1 555-000-1111
              </a>
            </li>
            <li className="inline-flex items-center gap-2">
              <CiGlobe className="text-xl flex-shrink-0" aria-hidden="true" />
              Available 24/7 Worldwide
            </li>
          </ul>
          <Link
            to="/contact"
            className="inline-block mt-6 text-main-gold border border-main-gold/60 px-5 py-2 rounded-full hover:bg-main-gold hover:text-primary-dark transition-colors"
          >
            Send us a message
          </Link>
        </div>
      </div>

      <p className="container mx-auto px-6 sm:px-8 mt-12 pt-6 border-t border-white/10 text-sm text-gray-400">
        © {new Date().getFullYear()} Sunrise Property. All rights reserved.
      </p>
    </motion.footer>
  );
};

export default Footer;
