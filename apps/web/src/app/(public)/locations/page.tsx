import type { Metadata } from "next";
import Link from "next/link";
import { FiAward, FiShield, FiStar, FiSun, FiTrendingUp, FiWifi } from "react-icons/fi";
import * as motion from "motion/react-client";
import { LocationsGrid } from "@/components/locations/LocationsGrid";

export const metadata: Metadata = {
  title: "Locations",
  description: "Why Dubai, Los Angeles and Miami lead luxury coastal real estate investment.",
};

const HERO_BADGES = [
  { Icon: FiTrendingUp, label: "High ROI Potential" },
  { Icon: FiShield, label: "Secure Investment" },
  { Icon: FiAward, label: "Premium Locations" },
];

const WHY_COASTAL = [
  {
    Icon: FiTrendingUp,
    title: "Higher Appreciation",
    text: "Coastal properties typically appreciate 2-3x faster than inland properties",
  },
  {
    Icon: FiSun,
    title: "Lifestyle Premium",
    text: "Unmatched quality of life with year-round outdoor activities",
  },
  {
    Icon: FiShield,
    title: "Limited Supply",
    text: "Finite oceanfront land ensures long-term value preservation",
  },
];

const WHY_US = [
  {
    Icon: FiAward,
    title: "Local Expertise",
    text: "15+ years specializing in luxury coastal properties",
  },
  {
    Icon: FiWifi,
    title: "Global Network",
    text: "International partnerships for seamless transactions",
  },
  {
    Icon: FiShield,
    title: "Proven Results",
    text: "$2B+ in successful coastal property transactions",
  },
  {
    Icon: FiStar,
    title: "White-Glove Service",
    text: "Personalized concierge service for every client",
  },
];

export default function LocationsPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeIn" }}
      className="min-h-screen bg-off-white"
    >
      <div className="bg-gradient-to-br from-ocean-blue to-teal-turquoise py-12 text-pure-white sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 text-center sm:px-6">
          <h1 className="mb-3 font-display text-3xl font-bold sm:mb-4 sm:text-4xl lg:text-5xl">
            Premium Coastal Destinations
          </h1>
          <p className="mx-auto mb-6 max-w-3xl px-4 text-lg text-gray-100 sm:mb-8 sm:text-xl">
            Discover why these three coastal cities represent the pinnacle of luxury real estate
            investment opportunities
          </p>
          <div className="flex flex-col items-center justify-center space-y-4 text-sm sm:flex-row sm:space-y-0 sm:space-x-8 sm:text-base">
            {HERO_BADGES.map(({ Icon, label }) => (
              <div key={label} className="flex items-center">
                <Icon className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 sm:px-6 sm:py-16">
        <div className="mb-12 text-center sm:mb-16">
          <h2 className="mb-4 font-display text-3xl font-bold text-primary-dark sm:mb-6 sm:text-4xl">
            Why Coastal Properties?
          </h2>
          <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 sm:gap-8 md:grid-cols-3">
            {WHY_COASTAL.map(({ Icon, title, text }) => (
              <div key={title} className="text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-main-gold sm:mb-4 sm:h-16 sm:w-16">
                  <Icon className="h-6 w-6 text-primary-dark sm:h-8 sm:w-8" />
                </div>
                <h3 className="mb-2 text-lg font-semibold text-primary-dark sm:text-xl">{title}</h3>
                <p className="text-sm text-medium-gray sm:text-base">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-12 sm:mb-16">
          <h2 className="mb-8 text-center font-display text-3xl font-bold text-primary-dark sm:mb-12 sm:text-4xl">
            Our Premium Locations
          </h2>
          <LocationsGrid />
        </div>

        <div className="mb-12 rounded-xl bg-pure-white p-6 shadow-[0_0_15px_rgba(0,0,0,0.1)] sm:mb-16 sm:p-8">
          <h2 className="mb-6 text-center font-display text-2xl font-bold text-primary-dark sm:mb-8 sm:text-3xl">
            Why Choose Sunrise Property for Coastal Investments?
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_US.map(({ Icon, title, text }) => (
              <div key={title} className="text-center">
                <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-main-gold sm:h-12 sm:w-12">
                  <Icon className="h-5 w-5 text-primary-dark sm:h-6 sm:w-6" />
                </div>
                <h3 className="mb-2 text-sm font-semibold text-primary-dark sm:text-base">
                  {title}
                </h3>
                <p className="text-xs text-medium-gray sm:text-sm">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center">
          <div className="rounded-xl bg-gradient-to-r from-ocean-blue to-teal-turquoise p-6 text-pure-white sm:p-8">
            <h2 className="mb-3 font-display text-2xl font-bold sm:mb-4 sm:text-3xl">
              Ready to Invest in Paradise?
            </h2>
            <p className="mx-auto mb-4 max-w-2xl px-4 text-lg sm:mb-6 sm:text-xl">
              Contact our coastal property specialists today to explore exclusive opportunities in
              these premium destinations.
            </p>
            <div className="mx-auto flex max-w-lg flex-col justify-center gap-3 sm:flex-row sm:gap-4">
              <Link
                href="/properties"
                className="rounded-lg bg-main-gold px-6 py-3 text-base font-medium text-primary-dark transition-colors hover:bg-light-gold sm:px-8 sm:py-4 sm:text-lg"
              >
                Browse All Properties
              </Link>
              <Link
                href="/contact"
                className="rounded-lg bg-overlay-white px-6 py-3 text-base font-medium text-primary-dark transition-colors hover:bg-white sm:px-8 sm:py-4 sm:text-lg"
              >
                Schedule Consultation
              </Link>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
