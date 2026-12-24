import type { Property } from "@sunrise/shared";

export const formatPrice = (price?: Partial<Property["price"]>) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: price?.currency || "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price?.amount ?? 0);

export const formatArea = ({ value, unit }: Property["details"]["area"]) =>
  `${value.toLocaleString("en-US")} ${unit === "sqm" ? "m²" : "sq ft"}`;

export const formatDate = (date: string | Date) =>
  new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

export const formatDateTime = (date: string | Date) =>
  new Date(date).toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

// "off-market" reads "Off market" everywhere it is shown
export const statusLabel = (status: string) => capitalize(status.replace(/-/g, " "));

export const primaryImage = (property: Pick<Property, "images">) =>
  property.images?.find((img) => img.isPrimary) || property.images?.[0];
