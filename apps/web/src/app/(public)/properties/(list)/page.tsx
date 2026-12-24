import type { Metadata } from "next";
import { PROPERTY_TYPES, type PropertyType } from "@sunrise/shared";
import { serverGet } from "@/lib/server-api";
import type { PropertyList } from "@/services/properties";
import { PropertiesBrowser } from "@/components/properties/PropertiesBrowser";
import { PAGE_SIZE, SORT_DEFAULTS } from "@/components/properties/query";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

// Same string the client builds from useSearchParams, so the server result can seed its cache
const toQuery = (params: Record<string, string | string[] | undefined>) =>
  new URLSearchParams(
    Object.entries(params).filter(
      (entry): entry is [string, string] => typeof entry[1] === "string",
    ),
  );

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { city } = await searchParams;
  return typeof city === "string" && city
    ? {
        title: `Luxury Properties in ${city}`,
        description: `Browse luxury homes for sale in ${city}.`,
        alternates: { canonical: `/properties?${new URLSearchParams({ city })}` },
      }
    : {
        title: "Properties",
        description: "Browse luxury villas, penthouses and waterfront homes.",
        alternates: { canonical: "/properties" },
      };
}

export default async function PropertiesPage({ searchParams }: Props) {
  const query = toQuery(await searchParams);
  // Fresh per request: filters vary too much to cache usefully
  const [initialData, available] = await Promise.all([
    // On failure the browser asks again and shows its own "Try again"
    serverGet<PropertyList>(
      "/properties",
      { limit: PAGE_SIZE, ...SORT_DEFAULTS, ...Object.fromEntries(query) },
      0,
    ).catch(() => null),
    serverGet<{ types: PropertyType[] }>("/properties/types").catch(() => null),
  ]);

  return (
    <PropertiesBrowser
      initialQuery={query.toString()}
      initialData={initialData}
      types={available?.types ?? [...PROPERTY_TYPES]}
    />
  );
}
