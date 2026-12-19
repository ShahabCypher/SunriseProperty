// Company facts shown in several places; change them here so every page agrees

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/properties", label: "Properties" },
  { href: "/locations", label: "Locations" },
  { href: "/contact", label: "Contact" },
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

// Home search budgets, matched to the average prices on the Locations page; value is "min-max" in USD
export const BUDGETS = [
  { value: "0-1000000", label: "Under $1M" },
  { value: "1000000-2000000", label: "$1M – $2M" },
  { value: "2000000-5000000", label: "$2M – $5M" },
  { value: "5000000-10000000", label: "$5M – $10M" },
  { value: "10000000-", label: "$10M+" },
];

export const budgetParams = (value: string) => {
  const [min = "", max = ""] = value.split("-");
  return { ...(Number(min) > 0 && { minPrice: min }), ...(max && { maxPrice: max }) };
};
