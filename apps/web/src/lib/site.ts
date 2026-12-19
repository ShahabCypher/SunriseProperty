// Company facts shown in several places; change them here so every page agrees

import { FiGrid, FiHome, FiMail, FiMapPin } from "react-icons/fi";

export const NAV_LINKS = [
  { href: "/", label: "Home", icon: FiHome },
  { href: "/properties", label: "Properties", icon: FiGrid },
  { href: "/locations", label: "Locations", icon: FiMapPin },
  { href: "/contact", label: "Contact", icon: FiMail },
];

export const CITIES = ["Dubai", "Los Angeles", "Miami"] as const;

export const CONTACT = {
  email: "info@sunriseproperty.com",
  salesEmail: "luxury@sunriseproperty.com",
  phones: [
    { label: "+971 4 123 4567", tel: "+97141234567" },
    { label: "+1 (555) 123-4567", tel: "+15551234567" },
  ],
  replyTime: "within 2 hours",
};

export const STATS = {
  soldBillions: 2,
  clients: 1200,
  specialists: 150,
  years: 15,
  satisfaction: 98,
};

// Home search budgets, sized to the listings (about $9M to $180M); value is "min-max" in USD
export const BUDGETS = [
  { value: "0-20000000", label: "Under $20M" },
  { value: "20000000-50000000", label: "$20M – $50M" },
  { value: "50000000-100000000", label: "$50M – $100M" },
  { value: "100000000-", label: "$100M+" },
];

export const budgetParams = (value: string) => {
  const [min = "", max = ""] = value.split("-");
  return { ...(Number(min) > 0 && { minPrice: min }), ...(max && { maxPrice: max }) };
};
