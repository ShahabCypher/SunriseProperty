// Shapes the API sends back (documents serialized to JSON)
import type { UserRole } from "./auth.ts";
import type { InquiryStatus } from "./inquiry.ts";
import type { AreaUnit, Currency, PropertyStatus, PropertyType } from "./property.ts";

export type User = {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  lastLogin: string | null;
  createdAt: string;
  updatedAt: string;
};

export type UserRef = Pick<User, "_id" | "name" | "email"> & { role?: UserRole };

export type PropertyImage = {
  _id: string;
  url: string;
  filename: string;
  originalName: string;
  alt: string;
  isPrimary: boolean;
  uploadedAt: string;
};

export type Property = {
  _id: string;
  name: string;
  description: string;
  location: {
    country: string;
    city: string;
    address: string;
    coordinates: { type: "Point"; coordinates: [number, number] };
  };
  price: { amount: number; currency: Currency };
  details: {
    bedrooms: number;
    bathrooms: number;
    area: { value: number; unit: AreaUnit };
    buildYear: number;
  };
  images: PropertyImage[];
  status: PropertyStatus;
  propertyType: PropertyType;
  features: string[];
  owner: UserRef | string;
  agent: UserRef | string | null;
  views: number;
  isFeatured: boolean;
  isActive: boolean;
  listedAt: string;
  soldAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type Inquiry = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  propertyInterest: string;
  property: { _id: string; name: string; location: { city: string } } | null;
  status: InquiryStatus;
  createdAt: string;
  updatedAt: string;
};

export type Pagination = {
  currentPage: number;
  totalPages: number;
  totalCount: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

export type PropertyStats = {
  overall: {
    totalProperties?: number;
    availableProperties?: number;
    soldProperties?: number;
    rentedProperties?: number;
    averagePrice?: number;
    totalViews?: number;
  };
  byType: { _id: PropertyType; count: number }[];
  byLocation: { _id: string; count: number }[];
};

// Every response: { success, message, data? }
export type ApiResponse<T = undefined> = {
  success: boolean;
  message: string;
  data: T;
};

export type ValidationErrorResponse = {
  success: false;
  message: string;
  errors?: { field: string; message: string; value?: unknown }[];
};
