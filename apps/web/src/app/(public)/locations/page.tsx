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
  { Icon: FiSun, title: "Lifestyle Premium", text: "Unmatched quality of life with year-round outdoor activities" },
  { Icon: FiShield, title: "Limited Supply", text: "Finite oceanfront land ensures long-term value preservation" },
];

const WHY_US = [
  { Icon: FiAward, title: "Local Expertise", text: "15+ years specializing in luxury coastal properties" },
  { Icon: FiWifi, title: "Global Network", text: "International partnerships for seamless transactions" },
  { Icon: FiShield, title: "Proven Results", text: "$2B+ in successful coastal property transactions" },
  { Icon: FiStar, title: "White-Glove Service", text: "Personalized concierge service for every client" },
];

export default function LocationsPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeIn" }}
      className="min-h-screen bg-off-white"
    >
      <div className="bg-gradient-to-br from-ocean-blue to-teal-turquoise text-pure-white py-12 sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display mb-3 sm:mb-4">
            Premium Coastal Destinations
          </h1>
          <p className="text-lg sm:text-xl text-gray-100 max-w-3xl mx-auto mb-6 sm:mb-8 px-4">
            Discover why these three coastal cities represent the pinnacle of luxury real estate investment
            opportunities
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-8 text-sm sm:text-base">
            {HERO_BADGES.map(({ Icon, label }) => (
              <div key={label} className="flex items-center">
                <Icon className="w-4 h-4 sm:w-5 sm:h-5 mr-2" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="text-center mb-12 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-primary-dark mb-4 sm:mb-6">
            Why Coastal Properties?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 max-w-4xl mx-auto">
            {WHY_COASTAL.map(({ Icon, title, text }) => (
              <div key={title} className="text-center">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-main-gold rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                  <Icon className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                </div>
                <h3 className="text-lg sm:text-xl font-semibold text-primary-dark mb-2">{title}</h3>
                <p className="text-medium-gray text-sm sm:text-base">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-12 sm:mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold font-display text-primary-dark text-center mb-8 sm:mb-12">
            Our Premium Locations
          </h2>
          <LocationsGrid />
        </div>

        <div className="bg-pure-white rounded-xl p-6 sm:p-8 shadow-[0_0_15px_rgba(0,0,0,0.1)] mb-12 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl font-bold font-display text-primary-dark text-center mb-6 sm:mb-8">
            Why Choose Sunrise Property for Coastal Investments?
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_US.map(({ Icon, title, text }) => (
              <div key={title} className="text-center">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-main-gold rounded-full flex items-center justify-center mx-auto mb-3">
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <h3 className="font-semibold text-primary-dark mb-2 text-sm sm:text-base">{title}</h3>
                <p className="text-medium-gray text-xs sm:text-sm">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="text-center">
          <div className="bg-gradient-to-r from-ocean-blue to-teal-turquoise text-pure-white p-6 sm:p-8 rounded-xl">
            <h2 className="text-2xl sm:text-3xl font-bold font-display mb-3 sm:mb-4">Ready to Invest in Paradise?</h2>
            <p className="text-lg sm:text-xl mb-4 sm:mb-6 max-w-2xl mx-auto px-4">
              Contact our coastal property specialists today to explore exclusive opportunities in these premium
              destinations.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center max-w-lg mx-auto">
              <Link
                href="/properties"
                className="bg-main-gold hover:bg-dark-gold text-pure-white px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-medium text-base sm:text-lg transition-colors"
              >
                Browse All Properties
              </Link>
              <Link
                href="/contact"
                className="bg-overlay-white text-primary-dark hover:bg-white px-6 sm:px-8 py-3 sm:py-4 rounded-lg font-medium text-base sm:text-lg transition-colors"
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
