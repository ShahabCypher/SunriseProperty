import type { Metadata } from "next";
import Link from "next/link";
import { FiClock, FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import { FaBuilding } from "react-icons/fa";
import { OBJECT_ID } from "@sunrise/shared";
import { CONTACT, STATS } from "@/lib/site";
import { ContactForm } from "@/components/contact/ContactForm";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Contact",
  description: "Talk to our luxury property experts in Dubai, Los Angeles and Miami.",
};

const CONTACT_INFO = [
  {
    Icon: FiPhone,
    title: "Phone",
    links: CONTACT.phones.map(({ label, tel }) => ({ label, href: `tel:${tel}` })),
    description: "Available 24/7 for urgent inquiries",
  },
  {
    Icon: FiMail,
    title: "Email",
    links: [CONTACT.email, CONTACT.salesEmail].map((email) => ({
      label: email,
      href: `mailto:${email}`,
    })),
    description: `We respond ${CONTACT.replyTime}`,
  },
];

const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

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

const NEXT_STEPS = [
  { title: "We read your message", text: `An advisor replies ${CONTACT.replyTime}, day or night.` },
  { title: "We build your shortlist", text: "Listings matched to your city, budget and timeline." },
  { title: "You view on your terms", text: "Tour in person or by private video call." },
];

const ABOUT_STATS = [
  { value: `${STATS.years}+`, label: "Years of Excellence" },
  { value: `$${STATS.soldBillions}B+`, label: "Properties Sold" },
  { value: `${STATS.satisfaction}%`, label: "Client Satisfaction" },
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
    <div className="min-h-screen animate-fade-in bg-off-white">
      <div className="relative overflow-hidden bg-primary-dark py-12 text-pure-white sm:py-16">
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative z-10 container mx-auto px-4 text-center sm:px-6 lg:px-8">
          <h1 className="mb-4 font-display text-3xl font-bold sm:mb-6 sm:text-4xl md:text-5xl lg:text-6xl">
            Get in Touch
          </h1>
          <p className="mx-auto max-w-3xl text-base leading-relaxed text-gray-100 sm:text-lg lg:text-xl">
            Connect with our luxury property experts. We&apos;re here to help you find your perfect
            coastal investment.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <ContactForm
              subject={typeof subject === "string" ? subject : undefined}
              property={property}
            />
          </div>

          <aside className="flex flex-col gap-6">
            {CONTACT_INFO.map(({ Icon, title, links, description }) => (
              <div
                key={title}
                className="rounded-2xl bg-pure-white p-6 shadow-[0_0_10px_rgba(0,0,0,0.1)]"
              >
                <h2 className="mb-3 flex items-center gap-3 text-lg font-semibold text-primary-dark">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-main-gold">
                    <Icon className="h-5 w-5 text-primary-dark" aria-hidden="true" />
                  </span>
                  {title}
                </h2>
                <ul className="space-y-1">
                  {links.map(({ label, href }) => (
                    <li key={href}>
                      <a
                        href={href}
                        className="font-medium break-all text-gold-text hover:underline"
                      >
                        {label}
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-sm text-medium-gray">{description}</p>
              </div>
            ))}

            {/* flex-1 stretches this card to the form's height so the column has no empty tail */}
            <div className="flex flex-1 flex-col rounded-2xl bg-primary-dark p-6 text-pure-white">
              <h2 className="mb-5 font-display text-xl font-bold">What happens next</h2>
              <ol className="space-y-5">
                {NEXT_STEPS.map(({ title, text }, i) => (
                  <li key={title} className="flex gap-4">
                    <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full border border-main-gold text-sm font-semibold text-main-gold">
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-semibold">{title}</p>
                      <p className="mt-1 text-sm text-gray-300">{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="mt-auto border-t border-white/15 pt-5 text-sm text-gray-300">
                <span className="font-semibold text-main-gold">
                  {STATS.clients.toLocaleString("en-US")}+
                </span>{" "}
                clients helped since 2009
              </p>
            </div>
          </aside>
        </div>

        <section className="mt-16 sm:mt-20">
          <h2 className="mb-6 font-display text-2xl font-bold text-primary-dark sm:mb-8 sm:text-3xl lg:text-4xl">
            Our Offices
          </h2>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {OFFICES.map((office) => (
              <div
                key={office.city}
                className="rounded-2xl border border-gray-100 bg-pure-white p-6 shadow-[0_0_10px_rgba(0,0,0,0.1)]"
              >
                <h3 className="flex flex-wrap items-center gap-2 text-xl font-semibold text-primary-dark">
                  <FaBuilding className="h-5 w-5 flex-shrink-0 text-main-gold" aria-hidden="true" />
                  {office.city}
                  {office.isHeadquarters && (
                    <span className="rounded-full bg-main-gold px-3 py-1 text-xs font-medium text-primary-dark">
                      Headquarters
                    </span>
                  )}
                </h3>
                <p className="mt-1 mb-4 text-medium-gray">{office.country}</p>

                <ul className="space-y-3 text-sm text-medium-gray">
                  <li className="flex items-start">
                    <FiMapPin
                      className="mt-0.5 mr-3 h-4 w-4 flex-shrink-0 text-main-gold"
                      aria-hidden="true"
                    />
                    {office.address}
                  </li>
                  <li className="flex items-center">
                    <FiPhone
                      className="mr-3 h-4 w-4 flex-shrink-0 text-main-gold"
                      aria-hidden="true"
                    />
                    <a href={telHref(office.phone)} className="font-medium hover:underline">
                      {office.phone}
                    </a>
                  </li>
                  <li className="flex items-center">
                    <FiMail
                      className="mr-3 h-4 w-4 flex-shrink-0 text-main-gold"
                      aria-hidden="true"
                    />
                    <a
                      href={`mailto:${office.email}`}
                      className="font-medium break-all hover:underline"
                    >
                      {office.email}
                    </a>
                  </li>
                  <li className="flex items-center">
                    <FiClock
                      className="mr-3 h-4 w-4 flex-shrink-0 text-main-gold"
                      aria-hidden="true"
                    />
                    {office.hours}
                  </li>
                </ul>

                <p className="mt-4 rounded-lg bg-light-section-background p-3 text-sm leading-relaxed text-medium-gray italic">
                  {office.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-16 rounded-2xl bg-pure-white p-8 shadow-[0_0_10px_rgba(0,0,0,0.1)] sm:mt-20 sm:p-10 lg:mt-24 lg:p-12">
          <h2 className="mb-8 text-center font-display text-2xl font-bold text-primary-dark sm:mb-10 sm:text-3xl lg:mb-12 lg:text-4xl">
            About Sunrise Property
          </h2>
          <div className="mb-8 grid grid-cols-1 gap-8 text-center sm:mb-10 sm:grid-cols-3 sm:gap-10 lg:mb-12 lg:gap-12">
            {ABOUT_STATS.map(({ value, label }) => (
              <div key={label}>
                <div className="mb-3 text-4xl font-bold text-gold-text sm:mb-4 sm:text-5xl lg:text-6xl">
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

        <div className="relative mt-16 overflow-hidden rounded-2xl bg-primary-dark p-8 text-center text-pure-white sm:mt-20 sm:p-10 lg:mt-24 lg:p-12">
          <div className="absolute inset-0 bg-black/10" />
          <div className="relative z-10">
            <h2 className="mb-4 font-display text-2xl font-bold sm:mb-6 sm:text-3xl lg:text-4xl">
              Prefer to Look Around First?
            </h2>
            <p className="mx-auto mb-6 max-w-3xl text-base leading-relaxed sm:mb-8 sm:text-lg lg:mb-10 lg:text-xl">
              Browse the full portfolio, then message us about any listing that catches your eye.
            </p>
            <Link href="/properties" className={buttonVariants({ size: "xl" })}>
              Browse Properties
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
