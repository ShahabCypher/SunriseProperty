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
      <div className="relative overflow-hidden bg-gradient-to-br from-ocean-blue to-teal-turquoise py-16 text-pure-white sm:py-20 lg:py-24">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative z-10 container mx-auto px-4 text-center sm:px-6 lg:px-8">
          <h1 className="mb-4 animate-fade-in font-display text-3xl font-bold sm:mb-6 sm:text-4xl md:text-5xl lg:text-6xl">
            Get in Touch
          </h1>
          <p className="mx-auto max-w-3xl text-base leading-relaxed text-gray-100 sm:text-lg lg:text-xl">
            Connect with our luxury property experts. We&apos;re here to help you find your perfect
            coastal investment.
          </p>
          <a
            href="#contact-form"
            className="mt-8 inline-block transform rounded-full bg-main-gold px-6 py-3 font-semibold text-white shadow-[0_0_10px_rgba(0,0,0,0.1)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-dark-gold hover:shadow-xl sm:mt-10 sm:px-8 sm:py-4"
          >
            Start Conversation
          </a>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="mb-16 grid grid-cols-1 gap-6 sm:mb-20 sm:grid-cols-2 sm:gap-8 lg:grid-cols-3 lg:gap-10">
          {CONTACT_INFO.map(({ Icon, title, details, description }) => (
            <div
              key={title}
              className="group rounded-2xl bg-pure-white p-6 text-center shadow-[0_0_10px_rgba(0,0,0,0.1)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl sm:p-8 lg:p-10"
            >
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-main-gold to-dark-gold transition-transform duration-300 group-hover:scale-110 sm:mb-6 sm:h-16 sm:w-16 lg:h-20 lg:w-20">
                <Icon className="h-6 w-6 text-white sm:h-8 sm:w-8 lg:h-10 lg:w-10" />
              </div>
              <h3 className="mb-3 text-lg font-semibold text-primary-dark sm:mb-4 sm:text-xl lg:text-2xl">
                {title}
              </h3>
              <div className="space-y-2">
                {details.map((detail) => (
                  <p
                    key={detail}
                    className="text-sm font-medium break-words text-main-gold sm:text-base lg:text-lg"
                  >
                    {detail}
                  </p>
                ))}
              </div>
              <p className="mt-3 text-sm text-medium-gray sm:mt-4 sm:text-base">{description}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-8 sm:gap-12 lg:gap-16">
          <ContactForm
            subject={typeof subject === "string" ? subject : undefined}
            property={property}
          />

          <div className="order-1">
            <h2 className="mb-6 font-display text-2xl font-bold text-primary-dark sm:mb-8 sm:text-3xl lg:text-4xl">
              Our Offices
            </h2>
            <div className="space-y-6 sm:space-y-8">
              {OFFICES.map((office) => (
                <div
                  key={office.city}
                  className="rounded-2xl border border-gray-100 bg-pure-white p-6 shadow-[0_0_10px_rgba(0,0,0,0.1)] transition-all duration-300 hover:shadow-xl sm:p-8"
                >
                  <div className="mb-4 sm:mb-6">
                    <h3 className="flex flex-wrap items-center gap-2 text-lg font-semibold text-primary-dark sm:text-xl lg:text-2xl">
                      <FaBuilding className="h-5 w-5 flex-shrink-0 text-main-gold sm:h-6 sm:w-6" />
                      <span>{office.city}</span>
                      {office.isHeadquarters && (
                        <span className="rounded-full bg-gradient-to-r from-main-gold to-dark-gold px-3 py-1 text-xs font-medium text-white sm:text-sm">
                          Headquarters
                        </span>
                      )}
                    </h3>
                    <p className="mt-1 text-sm text-medium-gray sm:text-base lg:text-lg">
                      {office.country}
                    </p>
                  </div>

                  <div className="space-y-3 text-sm text-medium-gray sm:space-y-4 sm:text-base">
                    <div className="flex items-start">
                      <FiMapPin className="mt-1 mr-3 h-4 w-4 flex-shrink-0 text-main-gold sm:mr-4 sm:h-5 sm:w-5" />
                      <span className="leading-relaxed break-words">{office.address}</span>
                    </div>
                    <div className="flex items-center">
                      <FiPhone className="mr-3 h-4 w-4 flex-shrink-0 text-main-gold sm:mr-4 sm:h-5 sm:w-5" />
                      <span className="font-medium">{office.phone}</span>
                    </div>
                    <div className="flex items-center">
                      <FiMail className="mr-3 h-4 w-4 flex-shrink-0 text-main-gold sm:mr-4 sm:h-5 sm:w-5" />
                      <span className="font-medium break-all">{office.email}</span>
                    </div>
                    <div className="flex items-center">
                      <FiClock className="mr-3 h-4 w-4 flex-shrink-0 text-main-gold sm:mr-4 sm:h-5 sm:w-5" />
                      <span>{office.hours}</span>
                    </div>
                  </div>

                  <p className="mt-4 rounded-lg bg-light-section-background p-3 text-sm leading-relaxed text-medium-gray italic sm:mt-6 sm:p-4 sm:text-base">
                    {office.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-16 rounded-2xl bg-pure-white p-8 shadow-[0_0_10px_rgba(0,0,0,0.1)] sm:mt-20 sm:p-10 lg:mt-24 lg:p-12">
          <h2 className="mb-8 text-center font-display text-2xl font-bold text-primary-dark sm:mb-10 sm:text-3xl lg:mb-12 lg:text-4xl">
            About Sunrise Property
          </h2>
          <div className="mb-8 grid grid-cols-1 gap-8 text-center sm:mb-10 sm:grid-cols-3 sm:gap-10 lg:mb-12 lg:gap-12">
            {ABOUT_STATS.map(({ value, label }) => (
              <div key={label} className="group">
                <div className="mb-3 text-4xl font-bold text-main-gold transition-transform duration-300 group-hover:scale-110 sm:mb-4 sm:text-5xl lg:text-6xl">
                  {value}
                </div>
                <div className="text-sm font-medium text-medium-gray sm:text-base lg:text-lg">
                  {label}
                </div>
              </div>
            ))}
          </div>
          <p className="mx-auto max-w-4xl text-center text-sm leading-relaxed text-medium-gray sm:text-base lg:text-lg">
            Founded in 2009, Sunrise Property has established itself as the premier luxury real
            estate agency specializing in coastal properties. Our team of expert advisors combines
            deep local knowledge with global reach to deliver exceptional results for our discerning
            clientele. Whether you&apos;re looking for a beachfront villa in Dubai, a Malibu estate
            in Los Angeles, or a South Beach penthouse in Miami, we have the expertise and
            connections to make your luxury property dreams a reality.
          </p>
        </div>

        <div className="relative mt-16 overflow-hidden rounded-2xl bg-gradient-to-r from-ocean-blue to-teal-turquoise p-8 text-center text-pure-white sm:mt-20 sm:p-10 lg:mt-24 lg:p-12">
          <div className="absolute inset-0 bg-black/10" />
          <div className="relative z-10">
            <h2 className="mb-4 font-display text-2xl font-bold sm:mb-6 sm:text-3xl lg:text-4xl">
              Ready to Start Your Journey?
            </h2>
            <p className="mx-auto mb-6 max-w-3xl text-base leading-relaxed sm:mb-8 sm:text-lg lg:mb-10 lg:text-xl">
              Schedule a consultation with our experts or browse our exclusive property portfolio.
            </p>
            <div className="mx-auto flex max-w-md flex-col justify-center gap-4 sm:flex-row sm:gap-6">
              <Link
                href="/properties"
                className="rounded-xl bg-main-gold px-6 py-3 text-sm font-semibold text-pure-white transition-all duration-300 hover:-translate-y-0.5 hover:bg-dark-gold hover:shadow-xl sm:px-8 sm:py-4 sm:text-base lg:text-lg"
              >
                Browse Properties
              </Link>
              <a
                href="#contact-form"
                className="rounded-xl bg-white/90 px-6 py-3 text-sm font-semibold text-primary-dark transition-all duration-300 hover:-translate-y-0.5 hover:bg-white hover:shadow-xl sm:px-8 sm:py-4 sm:text-base lg:text-lg"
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
