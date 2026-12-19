"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiFilter, FiGrid, FiList, FiPlus, FiSearch } from "react-icons/fi";
import { PROPERTY_STATUSES, PROPERTY_TYPES } from "@sunrise/shared";
import { cn } from "cn";
import { capitalize, formatPrice } from "@/lib/format";
import { getErrorMessage } from "@/lib/errors";
import { useAdminProperties } from "@/queries/properties";
import { AdminPropertyCard } from "@/components/admin/AdminPropertyCard";
import { PropertyActions } from "@/components/admin/PropertyActions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const DEFAULT_FILTERS = {
  search: "",
  // status=all is sent on purpose: without it the API shows only available listings
  status: "all",
  propertyType: "all",
  isFeatured: "all",
  sortBy: "createdAt",
  sortOrder: "desc",
  page: 1,
  limit: 12,
};

const goldButton =
  "flex items-center px-4 py-2 bg-main-gold text-pure-white rounded-lg hover:bg-dark-gold transition-colors";

export default function AdminProperties() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [searchInput, setSearchInput] = useState("");

  // Debounce typing so each keystroke doesn't hit the API
  useEffect(() => {
    const timer = setTimeout(() => {
      setFilters((prev) =>
        prev.search === searchInput.trim() ? prev : { ...prev, search: searchInput.trim(), page: 1 }
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const params = {
    ...filters,
    search: filters.search || undefined,
    propertyType: filters.propertyType === "all" ? undefined : filters.propertyType,
    isFeatured: filters.isFeatured === "all" ? undefined : filters.isFeatured,
  };
  const { data, isPending, isFetching, error } = useAdminProperties(params);
  const properties = data?.properties ?? [];
  const pagination = data?.pagination;

  const setFilter = (key: keyof typeof DEFAULT_FILTERS, value: string) =>
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  const isFiltered =
    !!filters.search || filters.status !== "all" || filters.propertyType !== "all" || filters.isFeatured !== "all";

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary-dark">Properties</h1>
          <p className="text-medium-gray mt-1">Manage all property listings ({pagination?.totalCount ?? 0} total)</p>
        </div>
        <Link href="/admin/properties/create" className={goldButton}>
          <FiPlus className="w-4 h-4 mr-2" />
          Add Property
        </Link>
      </div>

      <div className="bg-pure-white rounded-lg shadow-md border border-gray-200 p-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-medium-gray w-4 h-4" />
            <Input
              type="search"
              placeholder="Search properties..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              aria-label="Search properties"
              className="pl-10"
            />
          </div>

          <Select value={filters.status} onValueChange={(v) => setFilter("status", v)}>
            <SelectTrigger aria-label="Status" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              {PROPERTY_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {capitalize(status)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.propertyType} onValueChange={(v) => setFilter("propertyType", v)}>
            <SelectTrigger aria-label="Property type" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              {PROPERTY_TYPES.map((type) => (
                <SelectItem key={type} value={type}>
                  {capitalize(type)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={filters.isFeatured} onValueChange={(v) => setFilter("isFeatured", v)}>
            <SelectTrigger aria-label="Featured" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Properties</SelectItem>
              <SelectItem value="true">Featured Only</SelectItem>
              <SelectItem value="false">Non-Featured</SelectItem>
            </SelectContent>
          </Select>

          <Select
            value={`${filters.sortBy}-${filters.sortOrder}`}
            onValueChange={(value) => {
              const [sortBy, sortOrder] = value.split("-");
              setFilters((prev) => ({ ...prev, sortBy, sortOrder, page: 1 }));
            }}
          >
            <SelectTrigger aria-label="Sort by" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt-desc">Newest First</SelectItem>
              <SelectItem value="createdAt-asc">Oldest First</SelectItem>
              <SelectItem value="price.amount-desc">Price: High to Low</SelectItem>
              <SelectItem value="price.amount-asc">Price: Low to High</SelectItem>
              <SelectItem value="name-asc">Name: A to Z</SelectItem>
              <SelectItem value="name-desc">Name: Z to A</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FiFilter className="w-4 h-4 text-medium-gray" />
            <span className="text-sm text-medium-gray" aria-live="polite">
              {isFetching ? "Loading..." : `Showing ${properties.length} of ${pagination?.totalCount ?? 0} properties`}
            </span>
          </div>

          <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden" role="group" aria-label="Layout">
            {(
              [
                { mode: "grid", Icon: FiGrid, label: "Grid view" },
                { mode: "list", Icon: FiList, label: "Table view" },
              ] as const
            ).map(({ mode, Icon, label }) => (
              <button
                key={mode}
                type="button"
                onClick={() => setViewMode(mode)}
                aria-label={label}
                aria-pressed={viewMode === mode}
                className={cn(
                  "p-2",
                  viewMode === mode ? "bg-main-gold text-pure-white" : "bg-pure-white text-medium-gray hover:bg-gray-50"
                )}
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600">
          {getErrorMessage(error, "Failed to load properties")}
        </div>
      )}

      {isPending ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-96 rounded-lg" />
          ))}
        </div>
      ) : properties.length === 0 ? (
        <div className="text-center py-12 bg-pure-white rounded-lg shadow-md border border-gray-200">
          <FiGrid className="w-16 h-16 text-medium-gray mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-primary-dark mb-2">No Properties Found</h3>
          <p className="text-medium-gray mb-4">
            {isFiltered
              ? "Try adjusting your filters to see more results."
              : "Get started by adding your first property."}
          </p>
          <Link href="/admin/properties/create" className={cn(goldButton, "inline-flex")}>
            <FiPlus className="w-4 h-4 mr-2" />
            Add Property
          </Link>
        </div>
      ) : viewMode === "grid" ? (
        <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", isFetching && "opacity-60")}>
          {properties.map((property) => (
            <AdminPropertyCard key={property._id} property={property} />
          ))}
        </div>
      ) : (
        <div className={cn("bg-pure-white rounded-lg shadow-md border border-gray-200", isFetching && "opacity-60")}>
          <Table className="min-w-[860px]">
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Property</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Views</TableHead>
                <TableHead className="pr-4">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {properties.map((property) => (
                <TableRow key={property._id}>
                  <TableCell className="pl-4">
                    <p className="font-semibold text-primary-dark line-clamp-1">{property.name}</p>
                    <p className="text-medium-gray text-xs">
                      {property.location?.city}, {property.location?.country}
                    </p>
                  </TableCell>
                  <TableCell className="capitalize text-medium-gray">{property.propertyType}</TableCell>
                  <TableCell className="font-semibold text-main-gold">{formatPrice(property.price)}</TableCell>
                  <TableCell>
                    <StatusBadge status={property.status} />
                  </TableCell>
                  <TableCell className="text-medium-gray">{property.views || 0}</TableCell>
                  <TableCell className="pr-4">
                    <PropertyActions property={property} />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}
            disabled={!pagination.hasPrevPage}
            className="px-3 py-2 border border-gray-300 rounded-lg text-medium-gray hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="text-sm text-medium-gray">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <button
            type="button"
            onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}
            disabled={!pagination.hasNextPage}
            className="px-3 py-2 border border-gray-300 rounded-lg text-medium-gray hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
