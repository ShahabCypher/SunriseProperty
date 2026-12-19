"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { FiGrid, FiHome, FiList, FiMapPin, FiSearch } from "react-icons/fi";
import { PROPERTY_TYPES, type Property } from "@sunrise/shared";
import { cn } from "cn";
import { capitalize } from "@/lib/format";
import { propertyService, type PropertyList } from "@/services/properties";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PropertyCard } from "./PropertyCard";
import { PropertyDialog } from "./PropertyDialog";
import { PAGE_SIZE, SORT_DEFAULTS } from "./query";

const CITIES = ["Dubai", "Los Angeles", "Miami"];
// Radix Select has no empty value, so "any" stands for "no filter"
const ANY = "any";
// Typed fields wait for a pause before updating the URL (and the results)
const TYPED_FIELDS = ["search", "minPrice", "maxPrice"] as const;
type Typed = Record<(typeof TYPED_FIELDS)[number], string>;

const inputClass =
  "w-full px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold text-sm sm:text-base bg-white";
const selectClass = "w-full h-auto! py-2 sm:py-2.5 text-sm sm:text-base bg-white border-gray-300 rounded-lg";

type Props = { initialQuery: string; initialData: PropertyList | null };

export function PropertiesBrowser({ initialQuery, initialData }: Props) {
  // The URL is the single source of truth for filters, so links, back/forward
  // and shared URLs all show the same results
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const filters = { city: "", propertyType: "", ...SORT_DEFAULTS, ...Object.fromEntries(searchParams) };

  const { data, isPending, isFetching, isError, refetch } = useQuery({
    queryKey: ["properties", "public", queryString],
    queryFn: () =>
      propertyService.list({ limit: PAGE_SIZE, ...SORT_DEFAULTS, ...Object.fromEntries(searchParams) }),
    initialData: queryString === initialQuery && initialData ? initialData : undefined,
    placeholderData: keepPreviousData,
  });
  const properties = data?.properties ?? [];
  const pagination = data?.pagination;

  const [selected, setSelected] = useState<Property | null>(null);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const resultsRef = useRef<HTMLDivElement>(null);

  const urlTyped = Object.fromEntries(TYPED_FIELDS.map((k) => [k, searchParams.get(k) || ""])) as Typed;
  const [typed, setTyped] = useState<Typed>(urlTyped);

  // Shallow URL update: Next keeps useSearchParams in sync without a server round trip
  const updateParams = (changes: Record<string, string | number>, { resetPage = true } = {}) => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value === "" || value === ANY) next.delete(key);
      else next.set(key, String(value));
    }
    if (resetPage) next.delete("page");
    const search = next.toString();
    window.history.pushState(null, "", search ? `?${search}` : window.location.pathname);
  };

  // Keep the inputs in step when the URL changes from outside (links, reset, back).
  // Adjusted during render, React's pattern for state that follows a changing input
  const urlTypedKey = TYPED_FIELDS.map((k) => urlTyped[k]).join("\u0000");
  const [syncedKey, setSyncedKey] = useState(urlTypedKey);
  if (syncedKey !== urlTypedKey) {
    setSyncedKey(urlTypedKey);
    if (!TYPED_FIELDS.every((k) => typed[k].trim() === urlTyped[k])) setTyped(urlTyped);
  }

  // Push typed values to the URL after a short pause
  const typedKey = TYPED_FIELDS.map((k) => typed[k].trim()).join("\u0000");
  useEffect(() => {
    if (typedKey === urlTypedKey) return;
    const timer = setTimeout(() => {
      const [search, minPrice, maxPrice] = typedKey.split("\u0000");
      updateParams({ search, minPrice, maxPrice });
    }, 400);
    return () => clearTimeout(timer);
  }, [typedKey, urlTypedKey]);

  const submitTyped = (event: FormEvent) => {
    event.preventDefault();
    updateParams(Object.fromEntries(TYPED_FIELDS.map((k) => [k, typed[k].trim()])));
  };

  const hasActiveFilters = [...TYPED_FIELDS, "city", "propertyType"].some((k) => searchParams.get(k));

  const resetFilters = () => {
    setTyped({ search: "", minPrice: "", maxPrice: "" });
    window.history.pushState(null, "", window.location.pathname);
  };

  const goToPage = (page: number) => {
    updateParams({ page: page > 1 ? page : "" }, { resetPage: false });
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const count = pagination?.totalCount ?? 0;

  return (
    <div className="min-h-screen bg-off-white">
      <div className="bg-gradient-to-br from-ocean-blue to-teal-turquoise text-pure-white py-12 sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-display mb-3 sm:mb-4">
            Discover Your Dream Property
          </h1>
          <p className="text-lg sm:text-xl text-gray-100 max-w-2xl mx-auto mb-4 sm:mb-6 px-4">
            Explore our exclusive collection of luxury properties in the world&apos;s most desirable coastal
            destinations
          </p>
          {filters.city && (
            <div className="inline-flex items-center bg-main-gold text-primary-dark px-4 sm:px-6 py-2 rounded-full font-medium text-sm sm:text-base">
              <FiMapPin className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
              Showing properties in {filters.city}
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <form
          onSubmit={submitTyped}
          role="search"
          className="bg-pure-white rounded-lg shadow-md border border-gray-200 p-4 sm:p-6 mb-6 sm:mb-8"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-4">
            <div className="relative">
              <FiSearch
                aria-hidden="true"
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-medium-gray w-4 h-4"
              />
              <input
                type="search"
                placeholder="Search properties..."
                aria-label="Search properties"
                value={typed.search}
                onChange={(e) => setTyped({ ...typed, search: e.target.value })}
                className={`${inputClass} pl-10`}
              />
            </div>

            <Select value={filters.city || ANY} onValueChange={(city) => updateParams({ city })}>
              <SelectTrigger aria-label="City" className={selectClass}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY}>All Cities</SelectItem>
                {CITIES.map((city) => (
                  <SelectItem key={city} value={city}>
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={filters.propertyType || ANY}
              onValueChange={(propertyType) => updateParams({ propertyType })}
            >
              <SelectTrigger aria-label="Property type" className={selectClass}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ANY}>All Types</SelectItem>
                {PROPERTY_TYPES.map((type) => (
                  <SelectItem key={type} value={type}>
                    {capitalize(type)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-4">
            <input
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="Min Price"
              aria-label="Minimum price"
              value={typed.minPrice}
              onChange={(e) => setTyped({ ...typed, minPrice: e.target.value })}
              className={inputClass}
            />
            <input
              type="number"
              min="0"
              inputMode="numeric"
              placeholder="Max Price"
              aria-label="Maximum price"
              value={typed.maxPrice}
              onChange={(e) => setTyped({ ...typed, maxPrice: e.target.value })}
              className={inputClass}
            />

            <Select
              value={`${filters.sortBy}-${filters.sortOrder}`}
              onValueChange={(value) => {
                const [sortBy, sortOrder] = value.split("-");
                const isDefault = sortBy === SORT_DEFAULTS.sortBy && sortOrder === SORT_DEFAULTS.sortOrder;
                updateParams(isDefault ? { sortBy: "", sortOrder: "" } : { sortBy, sortOrder });
              }}
            >
              <SelectTrigger aria-label="Sort by" className={selectClass}>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt-desc">Newest First</SelectItem>
                <SelectItem value="createdAt-asc">Oldest First</SelectItem>
                <SelectItem value="price.amount-asc">Price: Low to High</SelectItem>
                <SelectItem value="price.amount-desc">Price: High to Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-medium-gray text-sm sm:text-base" aria-live="polite">
              {isFetching ? "Searching..." : `${count} ${count === 1 ? "property" : "properties"} found`}
              {filters.city && <span className="ml-2 text-main-gold">in {filters.city}</span>}
            </p>
            <div className="flex items-center gap-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-sm sm:text-base font-medium text-main-gold hover:text-dark-gold underline underline-offset-2"
                >
                  Clear filters
                </button>
              )}
              <div
                className="hidden sm:flex items-center border border-gray-300 rounded-lg overflow-hidden"
                role="group"
                aria-label="Layout"
              >
                {(
                  [
                    { mode: "grid", Icon: FiGrid, label: "Grid view" },
                    { mode: "list", Icon: FiList, label: "List view" },
                  ] as const
                ).map(({ mode, Icon, label }) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewMode(mode)}
                    aria-label={label}
                    aria-pressed={viewMode === mode}
                    className={cn(
                      "p-2.5",
                      viewMode === mode
                        ? "bg-main-gold text-pure-white"
                        : "bg-pure-white text-medium-gray hover:bg-gray-50"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </form>

        <div ref={resultsRef} className="scroll-mt-24">
          {isPending ? (
            <div className="flex items-center justify-center h-48 sm:h-64">
              <div className="w-6 h-6 sm:w-8 sm:h-8 border-2 border-main-gold border-t-transparent rounded-full animate-spin" />
            </div>
          ) : isError ? (
            <div className="text-center py-12 sm:py-16 px-4">
              <p className="text-primary-dark font-semibold mb-4">We couldn&apos;t load properties right now.</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="bg-main-gold hover:bg-dark-gold text-pure-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                Try again
              </button>
            </div>
          ) : properties.length > 0 ? (
            <div className={cn("transition-opacity", isFetching && "opacity-60")}>
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6"
                    : "space-y-4 sm:space-y-6"
                }
              >
                {properties.map((property) => (
                  <PropertyCard
                    key={property._id}
                    property={property}
                    viewMode={viewMode}
                    onClick={() => setSelected(property)}
                  />
                ))}
              </div>
              {pagination && <Pager pagination={pagination} onPage={goToPage} />}
            </div>
          ) : (
            <div className="text-center py-12 sm:py-16 px-4">
              <FiHome className="w-12 h-12 sm:w-16 sm:h-16 text-medium-gray mx-auto mb-4" />
              <h2 className="text-lg sm:text-xl font-semibold text-primary-dark mb-2">No Properties Found</h2>
              <p className="text-medium-gray mb-6 text-sm sm:text-base">
                Try adjusting your search criteria to find more properties.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="bg-main-gold hover:bg-dark-gold text-pure-white px-6 py-3 rounded-lg font-medium transition-colors text-sm sm:text-base"
                  >
                    Clear Filters
                  </button>
                )}
                <Link
                  href="/contact"
                  className="bg-pure-white text-main-gold border border-main-gold hover:bg-main-gold hover:text-pure-white px-6 py-3 rounded-lg font-medium transition-colors text-sm sm:text-base"
                >
                  Contact Us
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      <PropertyDialog property={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

type PagerProps = { pagination: PropertyList["pagination"]; onPage: (page: number) => void };

function Pager({ pagination, onPage }: PagerProps) {
  const { currentPage, totalPages, hasPrevPage, hasNextPage } = pagination;
  if (totalPages <= 1) return null;

  const maxVisible = 5;
  const start = Math.max(1, Math.min(currentPage - Math.floor(maxVisible / 2), totalPages - maxVisible + 1));
  const pages = Array.from({ length: Math.min(totalPages, start + maxVisible - 1) - start + 1 }, (_, i) => start + i);
  const plain = "px-3 sm:px-4 py-2 bg-pure-white text-medium-gray rounded-lg hover:bg-light-section-background text-sm sm:text-base";

  return (
    <nav aria-label="Pagination" className="flex flex-wrap justify-center items-center gap-1 sm:gap-2 mt-6 sm:mt-8 px-4">
      {hasPrevPage && (
        <button type="button" onClick={() => onPage(currentPage - 1)} className={plain}>
          Previous
        </button>
      )}
      {pages.map((page) => (
        <button
          key={page}
          type="button"
          onClick={() => onPage(page)}
          aria-current={page === currentPage ? "page" : undefined}
          aria-label={`Page ${page}`}
          className={page === currentPage ? cn(plain, "bg-main-gold text-pure-white hover:bg-main-gold") : plain}
        >
          {page}
        </button>
      ))}
      {hasNextPage && (
        <button type="button" onClick={() => onPage(currentPage + 1)} className={plain}>
          Next
        </button>
      )}
    </nav>
  );
}
