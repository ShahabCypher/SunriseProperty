"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { FiGrid, FiHome, FiList, FiSearch } from "react-icons/fi";
import { PROPERTY_TYPES } from "@sunrise/shared";
import { cn } from "cn";
import { capitalize } from "@/lib/format";
import { CITIES } from "@/lib/site";
import { useStoredState } from "@/lib/stored-state";
import { propertyService, type PropertyList } from "@/services/properties";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PropertyCard } from "./PropertyCard";
import { PAGE_SIZE, SORT_DEFAULTS } from "./query";
import { buttonVariants } from "@/components/ui/button";
import { rememberListQuery } from "@/components/BackLink";

// Radix Select has no empty value, so "any" stands for "no filter"
const ANY = "any";
// Typed fields wait for a pause before updating the URL (and the results)
const TYPED_FIELDS = ["search", "minPrice", "maxPrice"] as const;
type Typed = Record<(typeof TYPED_FIELDS)[number], string>;

// Prices are typed as plain digits and shown with thousands separators
const digitsOnly = (value: string) => value.replace(/\D/g, "");
const withCommas = (digits: string) => (digits ? Number(digits).toLocaleString("en-US") : "");

const inputClass =
  "w-full px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold text-sm sm:text-base bg-white";
const selectClass =
  "w-full h-auto! py-2 sm:py-2.5 text-sm sm:text-base bg-white border-gray-300 rounded-lg";

type Props = { initialQuery: string; initialData: PropertyList | null };

export function PropertiesBrowser({ initialQuery, initialData }: Props) {
  // The URL is the single source of truth for filters, so links, back/forward
  // and shared URLs all show the same results
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const filters = {
    city: "",
    propertyType: "",
    ...SORT_DEFAULTS,
    ...Object.fromEntries(searchParams),
  };

  const { data, isPending, isFetching, isError, refetch } = useQuery({
    queryKey: ["properties", "public", queryString],
    queryFn: () =>
      propertyService.list({
        limit: PAGE_SIZE,
        ...SORT_DEFAULTS,
        ...Object.fromEntries(searchParams),
      }),
    initialData: queryString === initialQuery && initialData ? initialData : undefined,
    placeholderData: keepPreviousData,
  });
  const properties = data?.properties ?? [];

  // Lets a property page's back link return to these exact filters
  useEffect(() => rememberListQuery("properties-list", queryString), [queryString]);
  const pagination = data?.pagination;

  const [storedView, setViewMode] = useStoredState("view:properties", "grid");
  const viewMode = storedView === "list" ? "list" : "grid";
  const resultsRef = useRef<HTMLDivElement>(null);

  const urlTyped = Object.fromEntries(
    TYPED_FIELDS.map((k) => [k, searchParams.get(k) || ""]),
  ) as Typed;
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

  const priceError =
    typed.minPrice && typed.maxPrice && Number(typed.minPrice) > Number(typed.maxPrice)
      ? "Minimum price is higher than maximum price"
      : "";

  // Push typed values to the URL after a short pause (not while the price range is impossible)
  const typedKey = TYPED_FIELDS.map((k) => typed[k].trim()).join("\u0000");
  useEffect(() => {
    if (typedKey === urlTypedKey || priceError) return;
    const timer = setTimeout(() => {
      const [search, minPrice, maxPrice] = typedKey.split("\u0000");
      updateParams({ search, minPrice, maxPrice });
    }, 400);
    return () => clearTimeout(timer);
  }, [typedKey, urlTypedKey, priceError]);

  const submitTyped = (event: FormEvent) => {
    event.preventDefault();
    if (priceError) return;
    updateParams(Object.fromEntries(TYPED_FIELDS.map((k) => [k, typed[k].trim()])));
  };

  const hasActiveFilters = [...TYPED_FIELDS, "city", "propertyType"].some((k) =>
    searchParams.get(k),
  );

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
      <div className="bg-primary-dark py-12 text-pure-white sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 text-center sm:px-6">
          <h1 className="mb-3 font-display text-3xl font-bold sm:mb-4 sm:text-4xl lg:text-5xl">
            Discover Your Dream Property
          </h1>
          <p className="mx-auto mb-4 max-w-2xl px-4 text-lg text-gray-100 sm:mb-6 sm:text-xl">
            Explore our exclusive collection of luxury properties in the world&apos;s most desirable
            coastal destinations
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8 sm:px-6 sm:py-12">
        <form
          onSubmit={submitTyped}
          role="search"
          className="mb-6 rounded-lg border border-gray-200 bg-pure-white p-4 shadow-md sm:mb-8 sm:p-6"
        >
          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            <div className="relative">
              <FiSearch
                aria-hidden="true"
                className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-medium-gray"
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

          <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            <div className="relative">
              <span
                aria-hidden="true"
                className="absolute top-1/2 left-3 -translate-y-1/2 text-medium-gray"
              >
                $
              </span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="Min price"
                aria-label="Minimum price"
                aria-invalid={false}
                aria-describedby={priceError ? "price-error" : undefined}
                value={withCommas(typed.minPrice)}
                onChange={(e) => setTyped({ ...typed, minPrice: digitsOnly(e.target.value) })}
                className={cn(inputClass, "pl-7", false && "border-destructive")}
              />
            </div>
            <div className="relative">
              <span
                aria-hidden="true"
                className="absolute top-1/2 left-3 -translate-y-1/2 text-medium-gray"
              >
                $
              </span>
              <input
                type="text"
                inputMode="numeric"
                placeholder="Max price"
                aria-label="Maximum price"
                aria-invalid={!!priceError}
                aria-describedby={priceError ? "price-error" : undefined}
                value={withCommas(typed.maxPrice)}
                onChange={(e) => setTyped({ ...typed, maxPrice: digitsOnly(e.target.value) })}
                className={cn(inputClass, "pl-7", !!priceError && "border-destructive")}
              />
            </div>

            <Select
              value={`${filters.sortBy}-${filters.sortOrder}`}
              onValueChange={(value) => {
                const [sortBy, sortOrder] = value.split("-");
                const isDefault =
                  sortBy === SORT_DEFAULTS.sortBy && sortOrder === SORT_DEFAULTS.sortOrder;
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

          {priceError && (
            <p id="price-error" role="alert" className="-mt-2 mb-4 text-sm text-destructive">
              {priceError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-medium-gray sm:text-base" aria-live="polite">
              {count} {count === 1 ? "property" : "properties"} found
              {filters.city && ` in ${filters.city}`}
              {isFetching && <span className="ml-2 italic">Updating…</span>}
            </p>
            <div className="flex items-center gap-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-sm font-medium text-gold-text underline underline-offset-2 hover:text-primary-dark sm:text-base"
                >
                  Clear filters
                </button>
              )}
              <div
                className="hidden items-center overflow-hidden rounded-lg border border-gray-300 sm:flex"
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
        </form>

        <div ref={resultsRef} className="scroll-mt-24">
          {isPending ? (
            <div className="flex h-48 items-center justify-center sm:h-64">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-main-gold border-t-transparent sm:h-8 sm:w-8" />
            </div>
          ) : isError ? (
            <div className="px-4 py-12 text-center sm:py-16">
              <p className="mb-4 font-semibold text-primary-dark">
                We couldn&apos;t load properties right now.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className={buttonVariants({ size: "xl" })}
              >
                Try again
              </button>
            </div>
          ) : properties.length > 0 ? (
            <div className={cn("transition-opacity", isFetching && "opacity-60")}>
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3"
                    : "space-y-4 sm:space-y-6"
                }
              >
                {properties.map((property) => (
                  <PropertyCard key={property._id} property={property} viewMode={viewMode} />
                ))}
              </div>
              {pagination && <Pager pagination={pagination} onPage={goToPage} />}
            </div>
          ) : (
            <div className="px-4 py-12 text-center sm:py-16">
              <FiHome className="mx-auto mb-4 h-12 w-12 text-medium-gray sm:h-16 sm:w-16" />
              <h2 className="mb-2 text-lg font-semibold text-primary-dark sm:text-xl">
                No Properties Found
              </h2>
              <p className="mb-6 text-sm text-medium-gray sm:text-base">
                Try adjusting your search criteria to find more properties.
              </p>
              <div className="mx-auto flex max-w-md flex-col justify-center gap-3 sm:flex-row">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className={buttonVariants({ size: "xl" })}
                  >
                    Clear Filters
                  </button>
                )}
                <Link href="/contact" className={buttonVariants({ variant: "gold", size: "xl" })}>
                  Contact Us
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

type PagerProps = { pagination: PropertyList["pagination"]; onPage: (page: number) => void };

function Pager({ pagination, onPage }: PagerProps) {
  const { currentPage, totalPages, hasPrevPage, hasNextPage } = pagination;
  if (totalPages <= 1) return null;

  const maxVisible = 5;
  const start = Math.max(
    1,
    Math.min(currentPage - Math.floor(maxVisible / 2), totalPages - maxVisible + 1),
  );
  const pages = Array.from(
    { length: Math.min(totalPages, start + maxVisible - 1) - start + 1 },
    (_, i) => start + i,
  );
  const plain =
    "px-3 sm:px-4 py-2 bg-pure-white text-medium-gray rounded-lg hover:bg-light-section-background text-sm sm:text-base";

  return (
    <nav
      aria-label="Pagination"
      className="mt-6 flex flex-wrap items-center justify-center gap-1 px-4 sm:mt-8 sm:gap-2"
    >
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
          className={
            page === currentPage
              ? cn(plain, "bg-main-gold text-primary-dark hover:bg-main-gold")
              : plain
          }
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
