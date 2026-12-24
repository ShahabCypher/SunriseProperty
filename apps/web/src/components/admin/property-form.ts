import type { AreaUnit, Currency, Property, PropertyStatus, PropertyType } from "@sunrise/shared";

// Inputs hold strings; the payload the API validates is built from them in toPayload
export type PropertyFormValues = {
  name: string;
  description: string;
  propertyType: PropertyType;
  status: PropertyStatus;
  price: { amount: string; currency: Currency };
  location: { address: string; city: string; country: string; latitude: string; longitude: string };
  details: {
    bedrooms: string;
    bathrooms: string;
    area: { value: string; unit: AreaUnit };
    buildYear: string;
  };
  features: { value: string }[];
  imageUrls: { url: string }[];
  isFeatured: boolean;
};

const str = (n: number | undefined | null) => (n === undefined || n === null ? "" : String(n));

export const toFormValues = (property?: Property): PropertyFormValues => {
  const [longitude, latitude] = property?.location?.coordinates?.coordinates ?? [];
  return {
    name: property?.name ?? "",
    description: property?.description ?? "",
    propertyType: property?.propertyType ?? "house",
    status: property?.status ?? "available",
    price: { amount: str(property?.price?.amount), currency: property?.price?.currency ?? "USD" },
    location: {
      address: property?.location?.address ?? "",
      city: property?.location?.city ?? "",
      country: property?.location?.country ?? "",
      latitude: str(latitude),
      longitude: str(longitude),
    },
    details: {
      bedrooms: str(property?.details?.bedrooms),
      bathrooms: str(property?.details?.bathrooms),
      area: {
        value: str(property?.details?.area?.value),
        unit: property?.details?.area?.unit ?? "sqft",
      },
      buildYear: str(property?.details?.buildYear),
    },
    features: (property?.features ?? []).map((value) => ({ value })),
    // The first image is the cover, so an older cover further down the list moves to the front
    imageUrls: (property?.images ?? [])
      .toSorted((a, b) => Number(b.isPrimary) - Number(a.isPrimary))
      .map(({ url }) => ({ url })),
    isFeatured: property?.isFeatured ?? false,
  };
};

// Blank optional numbers fall back the way the old form did; blank required ones stay undefined so the schema flags them
const num = (value: string) => (value.trim() === "" ? undefined : Number(value));

export const toPayload = (values: PropertyFormValues, includeFeatured: boolean) => ({
  name: values.name,
  description: values.description,
  propertyType: values.propertyType,
  status: values.status,
  price: { amount: num(values.price.amount), currency: values.price.currency },
  location: {
    address: values.location.address,
    city: values.location.city,
    country: values.location.country,
    // GeoJSON order: [longitude, latitude]
    coordinates: {
      type: "Point",
      coordinates: [num(values.location.longitude), num(values.location.latitude)],
    },
  },
  details: {
    bedrooms: num(values.details.bedrooms) ?? 0,
    bathrooms: num(values.details.bathrooms) ?? 0,
    area: { value: num(values.details.area.value), unit: values.details.area.unit },
    buildYear: num(values.details.buildYear) ?? new Date().getFullYear(),
  },
  features: values.features.map((f) => f.value.trim()).filter(Boolean),
  // Only admins may set featured; sending it as an agent is rejected
  ...(includeFeatured && { isFeatured: values.isFeatured }),
  imageUrls: values.imageUrls.map((i) => i.url),
});

// Where a schema issue on the payload shows up in the form
export const formPath = (path: readonly PropertyKey[]) => {
  const joined = path.map(String).join(".");
  if (joined === "location.coordinates.coordinates.0") return "location.longitude";
  if (joined === "location.coordinates.coordinates.1") return "location.latitude";
  if (joined.startsWith("location.coordinates")) return "location.latitude";
  if (/^features\.\d+$/.test(joined)) return `${joined}.value`;
  if (/^imageUrls\.\d+$/.test(joined)) return `${joined}.url`;
  return joined;
};
