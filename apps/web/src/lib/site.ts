// Company facts shown in several places; change them here so every page agrees

import { FiGrid, FiHome, FiMail, FiMapPin } from "react-icons/fi";

export const NAV_LINKS = [
  { href: "/", label: "Home", icon: FiHome },
  { href: "/properties", label: "Properties", icon: FiGrid },
  { href: "/locations", label: "Locations", icon: FiMapPin },
  { href: "/contact", label: "Contact", icon: FiMail },
];

export const DEFAULT_SHARE_IMAGE = "/images/hero-bg.webp";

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
