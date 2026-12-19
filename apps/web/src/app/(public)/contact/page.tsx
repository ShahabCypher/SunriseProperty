import type { Metadata } from "next";
import Link from "next/link";
import { FiClock, FiGlobe, FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import { FaBuilding } from "react-icons/fa";
import * as motion from "motion/react-client";
import { OBJECT_ID } from "@sunrise/shared";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description: "Talk to our luxury property experts in Dubai, Los Angeles and Miami.",
};

const CONTACT_INFO = [
  {
    Icon: FiPhone,
    title: "Phone",
    details: ["+971 4 123 4567", "+1 (555) 123-4567"],
    description: "Available 24/7 for urgent inquiries",
  },
  {
    Icon: FiMail,
    title: "Email",
    details: ["info@sunriseproperty.com", "luxury@sunriseproperty.com"],
    description: "We respond within 2 hours",
  },
  {
    Icon: FiGlobe,
    title: "Website",
    details: ["www.sunriseproperty.com"],
    description: "Explore our full portfolio online",
  },
];

const OFFICES = [
  {
    city: "Dubai",
    country: "United Arab Emirates",
    address: "Level 42, Burj Khalifa Tower, Downtown Dubai",
    phone: "+971 4 123 4567",
    email: "dubai@sunriseproperty.com",
    hours: "Sunday - Thursday: 9:00 AM - 6:00 PM",
    description: "Our flagship office in the heart of Dubai's business district",
    isHeadquarters: true,
  },
  {
    city: "Los Angeles",
    country: "United States",
    address: "9465 Wilshire Blvd, Suite 300, Beverly Hills, CA 90212",
    phone: "+1 (310) 555-0123",
    email: "la@sunriseproperty.com",
    hours: "Monday - Friday: 9:00 AM - 6:00 PM",
    description: "Serving the greater Los Angeles and Malibu areas",
  },
  {
    city: "Miami",
    country: "United States",
    address: "1000 Brickell Avenue, Suite 715, Miami, FL 33131",
    phone: "+1 (305) 555-0123",
    email: "miami@sunriseproperty.com",
    hours: "Monday - Friday: 9:00 AM - 6:00 PM",
    description: "Your gateway to South Florida luxury properties",
  },
];

const ABOUT_STATS = [
  { value: "15+", label: "Years of Excellence" },
  { value: "$2B+", label: "Properties Sold" },
  { value: "98%", label: "Client Satisfaction" },
];

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ContactPage({ searchParams }: Props) {
  // Set by a property's "Schedule Viewing" / "Request Info" links
  const { subject, propertyId, propertyName } = await searchParams;
  const property =
    typeof propertyId === "string" && OBJECT_ID.test(propertyId)
      ? { id: propertyId, name: typeof propertyName === "string" ? propertyName : "this property" }
      : undefined;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeIn" }}
      className="min-h-screen bg-off-white"
    >
      <div className="bg-gradient-to-br from-ocean-blue to-teal-turquoise text-pure-white py-16 sm:py-20 lg:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative z-10 container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold font-display mb-4 sm:mb-6 animate-fade-in">
            Get in Touch
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-gray-100 max-w-3xl mx-auto leading-relaxed">
            Connect with our luxury property experts. We&apos;re here to help you find your perfect coastal
            investment.
          </p>
          <a
            href="#contact-form"
            className="inline-block mt-8 sm:mt-10 bg-main-gold hover:bg-dark-gold text-white font-semibold py-3 sm:py-4 px-6 sm:px-8 rounded-full transform hover:-translate-y-0.5 transition-all duration-300 shadow-[0_0_10px_rgba(0,0,0,0.1)] hover:shadow-xl"
          >
            Start Conversation
          </a>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 lg:gap-10 mb-16 sm:mb-20">
          {CONTACT_INFO.map(({ Icon, title, details, description }) => (
            <div
              key={title}
              className="bg-pure-white p-6 sm:p-8 lg:p-10 rounded-2xl shadow-[0_0_10px_rgba(0,0,0,0.1)] hover:shadow-xl transition-all duration-300 text-center group hover:-translate-y-1"
            >
              <div className="w-14 h-14 sm:w-16 sm:h-16 lg:w-20 lg:h-20 bg-gradient-to-br from-main-gold to-dark-gold rounded-full flex items-center justify-center mx-auto mb-4 sm:mb-6 group-hover:scale-110 transition-transform duration-300">
                <Icon className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 text-white" />
              </div>
              <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-primary-dark mb-3 sm:mb-4">{title}</h3>
              <div className="space-y-2">
                {details.map((detail) => (
                  <p key={detail} className="text-main-gold font-medium text-sm sm:text-base lg:text-lg break-words">
                    {detail}
                  </p>
                ))}
              </div>
              <p className="text-medium-gray mt-3 sm:mt-4 text-sm sm:text-base">{description}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-8 sm:gap-12 lg:gap-16">
          <ContactForm subject={typeof subject === "string" ? subject : undefined} property={property} />

          <div className="order-1">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-display text-primary-dark mb-6 sm:mb-8">
              Our Offices
            </h2>
            <div className="space-y-6 sm:space-y-8">
              {OFFICES.map((office) => (
                <div
                  key={office.city}
                  className="bg-pure-white p-6 sm:p-8 rounded-2xl shadow-[0_0_10px_rgba(0,0,0,0.1)] hover:shadow-xl transition-all duration-300 border border-gray-100"
                >
                  <div className="mb-4 sm:mb-6">
                    <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-primary-dark flex items-center flex-wrap gap-2">
                      <FaBuilding className="w-5 h-5 sm:w-6 sm:h-6 text-main-gold flex-shrink-0" />
                      <span>{office.city}</span>
                      {office.isHeadquarters && (
                        <span className="px-3 py-1 bg-gradient-to-r from-main-gold to-dark-gold text-white text-xs sm:text-sm rounded-full font-medium">
                          Headquarters
                        </span>
                      )}
                    </h3>
                    <p className="text-medium-gray text-sm sm:text-base lg:text-lg mt-1">{office.country}</p>
                  </div>

                  <div className="space-y-3 sm:space-y-4 text-medium-gray text-sm sm:text-base">
                    <div className="flex items-start">
                      <FiMapPin className="w-4 h-4 sm:w-5 sm:h-5 mr-3 sm:mr-4 text-main-gold mt-1 flex-shrink-0" />
                      <span className="break-words leading-relaxed">{office.address}</span>
                    </div>
                    <div className="flex items-center">
                      <FiPhone className="w-4 h-4 sm:w-5 sm:h-5 mr-3 sm:mr-4 text-main-gold flex-shrink-0" />
                      <span className="font-medium">{office.phone}</span>
                    </div>
                    <div className="flex items-center">
                      <FiMail className="w-4 h-4 sm:w-5 sm:h-5 mr-3 sm:mr-4 text-main-gold flex-shrink-0" />
                      <span className="break-all font-medium">{office.email}</span>
                    </div>
                    <div className="flex items-center">
                      <FiClock className="w-4 h-4 sm:w-5 sm:h-5 mr-3 sm:mr-4 text-main-gold flex-shrink-0" />
                      <span>{office.hours}</span>
                    </div>
                  </div>

                  <p className="text-medium-gray text-sm sm:text-base mt-4 sm:mt-6 italic leading-relaxed bg-light-section-background p-3 sm:p-4 rounded-lg">
                    {office.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-16 sm:mt-20 lg:mt-24 bg-pure-white p-8 sm:p-10 lg:p-12 rounded-2xl shadow-[0_0_10px_rgba(0,0,0,0.1)]">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-display text-primary-dark mb-8 sm:mb-10 lg:mb-12 text-center">
            About Sunrise Property
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-10 lg:gap-12 text-center mb-8 sm:mb-10 lg:mb-12">
            {ABOUT_STATS.map(({ value, label }) => (
              <div key={label} className="group">
                <div className="text-4xl sm:text-5xl lg:text-6xl font-bold text-main-gold mb-3 sm:mb-4 group-hover:scale-110 transition-transform duration-300">
                  {value}
                </div>
                <div className="text-medium-gray text-sm sm:text-base lg:text-lg font-medium">{label}</div>
              </div>
            ))}
          </div>
          <p className="text-center max-w-4xl mx-auto text-medium-gray leading-relaxed text-sm sm:text-base lg:text-lg">
            Founded in 2009, Sunrise Property has established itself as the premier luxury real estate agency
            specializing in coastal properties. Our team of expert advisors combines deep local knowledge with global
            reach to deliver exceptional results for our discerning clientele. Whether you&apos;re looking for a
            beachfront villa in Dubai, a Malibu estate in Los Angeles, or a South Beach penthouse in Miami, we have
            the expertise and connections to make your luxury property dreams a reality.
          </p>
        </div>

        <div className="mt-16 sm:mt-20 lg:mt-24 bg-gradient-to-r from-ocean-blue to-teal-turquoise text-pure-white p-8 sm:p-10 lg:p-12 rounded-2xl text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-black/10" />
          <div className="relative z-10">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold font-display mb-4 sm:mb-6">
              Ready to Start Your Journey?
            </h2>
            <p className="text-base sm:text-lg lg:text-xl mb-6 sm:mb-8 lg:mb-10 max-w-3xl mx-auto leading-relaxed">
              Schedule a consultation with our experts or browse our exclusive property portfolio.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center max-w-md mx-auto">
              <Link
                href="/properties"
                className="bg-main-gold hover:bg-dark-gold text-pure-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-semibold text-sm sm:text-base lg:text-lg transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl"
              >
                Browse Properties
              </Link>
              <a
                href="#contact-form"
                className="bg-white/90 text-primary-dark hover:bg-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-semibold text-sm sm:text-base lg:text-lg transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl"
              >
                Schedule Consultation
              </a>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
