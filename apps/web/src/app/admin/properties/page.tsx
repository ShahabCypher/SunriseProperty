"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FiFilter, FiGrid, FiList, FiPlus, FiSearch } from "react-icons/fi";
import { PROPERTY_STATUSES, PROPERTY_TYPES } from "@sunrise/shared";
import { cn } from "cn";
import { capitalize, formatPrice, statusLabel } from "@/lib/format";
import { getErrorMessage } from "@/lib/errors";
import { useStoredState } from "@/lib/stored-state";
import { useAdminProperties } from "@/queries/properties";
import { rememberListQuery } from "@/components/BackLink";
import { AdminLoadingState } from "@/components/admin/AdminLoadingState";
import { AdminPropertyCard } from "@/components/admin/AdminPropertyCard";
import { PropertyActions } from "@/components/admin/PropertyActions";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

// Filters live in the URL, so View/Edit and Back (or a save) return to the same list
const DEFAULT_FILTERS = {
  search: "",
  // status=all is sent on purpose: without it the API shows only available listings
  status: "all",
  propertyType: "all",
  isFeatured: "all",
  sortBy: "createdAt",
  sortOrder: "desc",
  page: "1",
};
type Filters = typeof DEFAULT_FILTERS;
const PAGE_SIZE = 12;

export default function AdminPropertiesPage() {
  // useSearchParams needs a Suspense boundary for the static build
  return (
    <Suspense fallback={<AdminLoadingState message="Loading properties..." />}>
      <AdminProperties />
    </Suspense>
  );
}

function AdminProperties() {
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const filters: Filters = { ...DEFAULT_FILTERS, ...Object.fromEntries(searchParams) };
  const [storedView, setViewMode] = useStoredState("view:admin-properties", "grid");
  const viewMode = storedView === "list" ? "list" : "grid";

  // Shallow URL update; values back at their default leave the URL
  const updateFilters = (changes: Partial<Filters>, { resetPage = true } = {}) => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value === DEFAULT_FILTERS[key as keyof Filters]) next.delete(key);
      else next.set(key, value);
    }
    if (resetPage) next.delete("page");
    const search = next.toString();
    window.history.pushState(null, "", search ? `?${search}` : window.location.pathname);
  };

  useEffect(() => rememberListQuery("admin-properties-list", queryString), [queryString]);

  // The search box follows the URL when it changes from outside (Back, a link)
  const [searchInput, setSearchInput] = useState(filters.search);
  const [syncedSearch, setSyncedSearch] = useState(filters.search);
  if (syncedSearch !== filters.search) {
    setSyncedSearch(filters.search);
    if (searchInput.trim() !== filters.search) setSearchInput(filters.search);
  }

  // Debounce typing so each keystroke doesn't hit the API
  useEffect(() => {
    if (searchInput.trim() === filters.search) return;
    const timer = setTimeout(() => updateFilters({ search: searchInput.trim() }), 300);
    return () => clearTimeout(timer);
  }, [searchInput, filters.search]);

  const params = {
    ...filters,
    limit: PAGE_SIZE,
    search: filters.search || undefined,
    propertyType: filters.propertyType === "all" ? undefined : filters.propertyType,
    isFeatured: filters.isFeatured === "all" ? undefined : filters.isFeatured,
  };
  const { data, isPending, isFetching, error } = useAdminProperties(params);
  const properties = data?.properties ?? [];
  const pagination = data?.pagination;

  const setFilter = (key: keyof Filters, value: string) => updateFilters({ [key]: value });
  const isFiltered =
    !!filters.search ||
    filters.status !== "all" ||
    filters.propertyType !== "all" ||
    filters.isFeatured !== "all";
  const goToPage = (page: number) => {
    updateFilters({ page: String(page) }, { resetPage: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-primary-dark">Properties</h1>
          <p className="mt-1 text-medium-gray">
            Manage all property listings ({pagination?.totalCount ?? 0} total)
          </p>
        </div>
        <Link href="/admin/properties/create" className={buttonVariants()}>
          <FiPlus />
          Add Property
        </Link>
      </div>

      <div className="rounded-lg border border-gray-200 bg-pure-white p-6 shadow-md">
        <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-5">
          <div className="relative">
            <FiSearch className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-medium-gray" />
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
                  {statusLabel(status)}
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
              updateFilters({ sortBy, sortOrder });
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
            <FiFilter className="h-4 w-4 text-medium-gray" />
            <span className="text-sm text-medium-gray" aria-live="polite">
              {isFetching
                ? "Loading..."
                : `Showing ${properties.length} of ${pagination?.totalCount ?? 0} properties`}
            </span>
          </div>

          <div
            className="flex items-center overflow-hidden rounded-lg border border-gray-300"
            role="group"
            aria-label="Layout"
          >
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
                  viewMode === mode
                    ? "bg-main-gold text-primary-dark"
                    : "bg-pure-white text-medium-gray hover:bg-gray-50",
                )}
              >
                <Icon className="h-4 w-4" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-600">
          {getErrorMessage(error, "Failed to load properties")}
        </div>
      )}

      {isPending ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-96 rounded-lg" />
          ))}
        </div>
      ) : properties.length === 0 ? (
        <div className="rounded-lg border border-gray-200 bg-pure-white py-12 text-center shadow-md">
          <FiGrid className="mx-auto mb-4 h-16 w-16 text-medium-gray" />
          <h3 className="mb-2 text-lg font-semibold text-primary-dark">No Properties Found</h3>
          <p className="mb-4 text-medium-gray">
            {isFiltered
              ? "Try adjusting your filters to see more results."
              : "Get started by adding your first property."}
          </p>
          <Link href="/admin/properties/create" className={buttonVariants()}>
            <FiPlus />
            Add Property
          </Link>
        </div>
      ) : viewMode === "grid" ? (
        <div
          className={cn(
            "grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3",
            isFetching && "opacity-60",
          )}
        >
          {properties.map((property) => (
            <AdminPropertyCard key={property._id} property={property} />
          ))}
        </div>
      ) : (
        <div
          className={cn(
            "rounded-lg border border-gray-200 bg-pure-white shadow-md",
            isFetching && "opacity-60",
          )}
        >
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
                    <p className="line-clamp-1 font-semibold text-primary-dark">{property.name}</p>
                    <p className="text-xs text-medium-gray">
                      {property.location?.city}, {property.location?.country}
                    </p>
                  </TableCell>
                  <TableCell className="text-medium-gray capitalize">
                    {property.propertyType}
                  </TableCell>
                  <TableCell className="font-semibold text-gold-text">
                    {formatPrice(property.price)}
                  </TableCell>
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
            onClick={() => goToPage(pagination.currentPage - 1)}
            disabled={!pagination.hasPrevPage}
            className="rounded-lg border border-gray-300 px-3 py-2 text-medium-gray hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-sm text-medium-gray">
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <button
            type="button"
            onClick={() => goToPage(pagination.currentPage + 1)}
            disabled={!pagination.hasNextPage}
            className="rounded-lg border border-gray-300 px-3 py-2 text-medium-gray hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
