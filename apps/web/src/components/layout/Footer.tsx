import Link from "next/link";
import { MdOutlineMail, MdOutlineSmartphone } from "react-icons/md";
import { CiGlobe } from "react-icons/ci";
import { CITIES, CONTACT, NAV_LINKS } from "@/lib/site";

const headingClass = "text-main-gold text-xl font-display font-medium";
const linkClass = "inline-block text-gray-300 transition-colors hover:text-main-gold";

export function Footer() {
  return (
    <footer className="bg-primary-dark pt-16 pb-10 on-dark">
      <div className="container mx-auto grid gap-12 px-6 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        <div>
          <h2 className={headingClass}>Sunrise Property</h2>
          <p className="mt-5 max-w-sm text-gray-300">
            Your gateway to the world&apos;s most exclusive coastal properties. We specialize in
            luxury real estate across Dubai, Los Angeles, and Miami&apos;s most prestigious
            waterfront communities.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className={headingClass}>Explore</h2>
          <ul className="mt-5 flex flex-col gap-2">
            {NAV_LINKS.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className={linkClass}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Luxury markets">
          <h2 className={headingClass}>Luxury Markets</h2>
          <ul className="mt-5 flex flex-col gap-2">
            {CITIES.map((city) => (
              <li key={city}>
                <Link href={`/properties?city=${encodeURIComponent(city)}`} className={linkClass}>
                  {city} Properties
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
                href={`mailto:${CONTACT.email}`}
                className="inline-flex items-center gap-2 break-all transition-colors hover:text-main-gold"
              >
                <MdOutlineMail className="flex-shrink-0 text-xl" aria-hidden="true" />
                {CONTACT.email}
              </a>
            </li>
            {CONTACT.phones.map(({ label, tel }) => (
              <li key={tel}>
                <a
                  href={`tel:${tel}`}
                  className="inline-flex items-center gap-2 transition-colors hover:text-main-gold"
                >
                  <MdOutlineSmartphone className="flex-shrink-0 text-xl" aria-hidden="true" />
                  {label}
                </a>
              </li>
            ))}
            <li className="inline-flex items-center gap-2">
              <CiGlobe className="flex-shrink-0 text-xl" aria-hidden="true" />
              Available 24/7 Worldwide
            </li>
          </ul>
          <Link
            href="/contact"
            className="mt-6 inline-block rounded-lg border-2 border-main-gold px-5 py-2.5 text-main-gold transition-colors hover:bg-main-gold hover:text-primary-dark"
          >
            Send us a message
          </Link>
        </div>
      </div>

      <div className="container mx-auto mt-12 flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-t border-white/10 px-6 pt-6 text-sm text-gray-300 sm:px-8">
        <p>© {new Date().getFullYear()} Sunrise Property. All rights reserved.</p>
        <nav aria-label="Legal" className="flex gap-6">
          <Link href="/privacy" className={linkClass}>
            Privacy Policy
          </Link>
          <Link href="/terms" className={linkClass}>
            Terms of Use
          </Link>
        </nav>
      </div>
    </footer>
  );
}
