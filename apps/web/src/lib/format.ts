import type { Property } from "@sunrise/shared";

export const formatPrice = (price?: Partial<Property["price"]>) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: price?.currency || "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price?.amount ?? 0);

export const formatDate = (date: string | Date) =>
  new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

export const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

export const primaryImage = (property: Pick<Property, "images">) =>
  property.images?.find((img) => img.isPrimary) || property.images?.[0];
