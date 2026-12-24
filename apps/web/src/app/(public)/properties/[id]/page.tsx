import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cn } from "cn";
import { FiCalendar, FiMapPin, FiSquare, FiStar } from "react-icons/fi";
import { FaBath, FaBed } from "react-icons/fa";
import { OBJECT_ID, type Property, type PropertyStatus } from "@sunrise/shared";
import { serverGet } from "@/lib/server-api";
import { capitalize, formatArea, formatDate, formatPrice, primaryImage } from "@/lib/format";
import { getImageSrc } from "@/lib/image";
import { DEFAULT_SHARE_IMAGE } from "@/lib/site";
import { buttonVariants } from "@/components/ui/button";
import { BackLink } from "@/components/BackLink";
import { StatusBadge } from "@/components/StatusBadge";
import { PropertyDescription } from "@/components/properties/PropertyDescription";
import { PropertyGallery } from "@/components/properties/PropertyGallery";
import { PropertyMap } from "@/components/properties/PropertyMapLazy";
import { ShareButton } from "@/components/properties/ShareButton";
import { SimilarHomes } from "@/components/properties/SimilarHomes";

type Props = { params: Promise<{ id: string }> };

// Not cached: the API counts a view on every GET, and fetches in one request are deduplicated
const getProperty = async (id: string) =>
  OBJECT_ID.test(id)
    ? ((await serverGet<{ property: Property }>(`/properties/${id}`, {}, 0))?.property ?? null)
    : null;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  // undefined means it couldn't be loaded; the page itself then shows the error
  const property = await getProperty((await params).id).catch(() => undefined);
  if (!property) return { title: property === null ? "Property not found" : "Property" };
  return {
    title: property.name,
    description: property.description?.slice(0, 160),
    alternates: { canonical: `/properties/${property._id}` },
    openGraph: {
      type: "website",
      siteName: "Sunrise Property",
      images: getImageSrc(primaryImage(property)?.url) || DEFAULT_SHARE_IMAGE,
    },
  };
}

// The contact form picks these up to prefill the subject and link the inquiry to the listing
const contactHref = (property: Property, prefix: string) =>
  `/contact?${new URLSearchParams({
    subject: `${prefix}: ${property.name}`,
    propertyId: property._id,
    propertyName: property.name,
  })}`;

const STATUS_NOTES: Partial<Record<PropertyStatus, string>> = {
  sold: "This home has been sold",
  rented: "This home has been rented",
  pending: "An offer on this home is pending",
};

const sectionTitle = "mb-3 font-display text-xl font-semibold text-primary-dark sm:text-2xl";

export default async function PropertyPage({ params }: Props) {
  const property = await getProperty((await params).id);
  if (!property) notFound();

  const { details, location } = property;
  // Only facts the listing has; missing ones are left out rather than shown as 0
  const stats = [
    details?.bedrooms ? { Icon: FaBed, value: details.bedrooms, label: "Bedrooms" } : null,
    details?.bathrooms ? { Icon: FaBath, value: details.bathrooms, label: "Bathrooms" } : null,
    details?.area?.value
      ? {
          Icon: FiSquare,
          value: formatArea(details.area),
          label: "Living area",
        }
      : null,
    details?.buildYear
      ? {
          Icon: FiCalendar,
          value: details.buildYear,
          label: details.buildYear > new Date().getFullYear() ? "Completes" : "Built",
        }
      : null,
  ].filter((stat) => stat !== null);
  const statusNote = STATUS_NOTES[property.status];
  const isClosed = property.status === "sold" || property.status === "rented";

  return (
    <div className="container mx-auto px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <BackLink
        href="/properties"
        storageKey="properties-list"
        label="All properties"
        className="mb-6 text-sm font-medium text-gold-text hover:underline"
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            {statusNote && (
              <StatusBadge status={property.status} className="px-3 py-1 text-sm font-medium" />
            )}
            <span className="rounded-full bg-gray-100 px-3 py-1 text-sm text-medium-gray">
              {capitalize(property.propertyType)}
            </span>
            {property.isFeatured && (
              <span className="flex items-center rounded-full bg-main-gold px-3 py-1 text-sm font-medium text-primary-dark">
                <FiStar className="mr-1 h-4 w-4" aria-hidden="true" />
                Featured
              </span>
            )}
          </div>
          <h1 className="font-display text-3xl font-bold text-primary-dark sm:text-4xl">
            {property.name}
          </h1>
          <p className="mt-2 flex items-start text-medium-gray">
            <FiMapPin className="mt-1 mr-2 h-4 w-4 flex-shrink-0" aria-hidden="true" />
            {[location?.address, location?.city, location?.country].filter(Boolean).join(", ")}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 sm:flex-col sm:items-end">
          <p className="text-3xl font-bold text-gold-text sm:text-4xl">
            {formatPrice(property.price)}
          </p>
          <ShareButton title={property.name} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <PropertyGallery name={property.name} images={property.images} />

          {stats.length > 0 && (
            <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {stats.map(({ Icon, value, label }) => (
                <div
                  key={label}
                  className="flex flex-col-reverse rounded-lg bg-light-section-background p-4 text-center"
                >
                  <dt className="text-sm text-medium-gray">{label}</dt>
                  <dd className="text-xl font-bold text-primary-dark">
                    <Icon className="mx-auto mb-2 h-6 w-6 text-main-gold" aria-hidden="true" />
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          {property.description && (
            <section>
              <h2 className={sectionTitle}>Description</h2>
              <PropertyDescription text={property.description} />
            </section>
          )}

          {property.features?.length > 0 && (
            <section>
              <h2 className={sectionTitle}>Features</h2>
              <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-3">
                {property.features.map((feature) => (
                  <li key={feature} className="flex items-center text-medium-gray capitalize">
                    <span className="mr-3 h-2 w-2 flex-shrink-0 rounded-full bg-main-gold" />
                    {feature}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {location?.coordinates?.coordinates && (
            <section>
              <h2 className={sectionTitle}>Location</h2>
              <PropertyMap property={property} className="h-64 sm:h-80" />
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-28 lg:self-start">
          <div className="rounded-2xl bg-primary-dark p-6 text-pure-white on-dark">
            <h2 className="mb-2 font-display text-xl font-semibold">
              {statusNote ?? "Interested in this property?"}
            </h2>
            <p className="mb-5 text-gray-200">
              {isClosed
                ? "It's no longer available, but we have others you may like."
                : "Our team can arrange a private viewing or answer your questions."}
            </p>
            {isClosed ? (
              <a href="#similar-homes" className={cn(buttonVariants({ size: "xl" }), "w-full")}>
                See similar homes
              </a>
            ) : (
              <div className="flex flex-col gap-3">
                <Link
                  href={contactHref(property, "Viewing request")}
                  className={buttonVariants({ size: "xl" })}
                >
                  Schedule Viewing
                </Link>
                <Link
                  href={contactHref(property, "Information request")}
                  className={buttonVariants({ variant: "secondary", size: "xl" })}
                >
                  Request Info
                </Link>
              </div>
            )}
            <p className="mt-5 text-sm text-gray-300">Listed {formatDate(property.createdAt)}</p>
          </div>
        </aside>
      </div>

      <Suspense fallback={null}>
        <SimilarHomes property={property} />
      </Suspense>
    </div>
  );
}
