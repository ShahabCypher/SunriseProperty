import type { MetadataRoute } from "next";
import { serverGet } from "@/lib/server-api";
import { SITE_URL } from "@/lib/site-url";
import type { PropertyList } from "@/services/properties";

const PAGES = ["/", "/properties", "/locations", "/contact", "/privacy", "/terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // shortcut: lists the 100 newest homes for sale, page through them once there are more
  const list = await serverGet<PropertyList>("/properties", { limit: 100 }).catch(() => null);
  return [
    ...PAGES.map((path) => ({ url: SITE_URL + path })),
    ...(list?.properties ?? []).map(({ _id, updatedAt }) => ({
      url: `${SITE_URL}/properties/${_id}`,
      lastModified: updatedAt,
    })),
  ];
}
