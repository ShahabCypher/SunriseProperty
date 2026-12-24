"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { FiChevronDown, FiChevronLeft, FiChevronRight, FiHome } from "react-icons/fi";
import { PROPERTY_TYPES } from "@sunrise/shared";
import { cn } from "cn";
import { capitalize } from "@/lib/format";
import { CITIES } from "@/lib/site";
import { useStoredState } from "@/lib/stored-state";
import { propertyService, type PropertyList } from "@/services/properties";
import { PropertyCard } from "./PropertyCard";
import {
  activePillClass,
  ClearFiltersButton,
  countLabel,
  FilterBar,
  FilterChips,
  filterChips,
  FilterDivider,
  FilterSelects,
  FilterSheet,
  LayoutToggle,
  SortSelect,
  type Filter,
} from "./filters";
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
const compactUsd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  notation: "compact",
  maximumFractionDigits: 1,
});
const priceRangeLabel = (min: string, max: string) => {
  const lo = min ? compactUsd.format(Number(min)) : "";
  const hi = max ? compactUsd.format(Number(max)) : "";
  if (lo && hi) return `${lo} – ${hi}`;
  if (lo) return `${lo}+`;
  if (hi) return `Up to ${hi}`;
  return "";
};

const priceInputClass =
  "h-10 w-full rounded-lg border border-gray-200 bg-pure-white pr-3 pl-7 text-sm text-primary-dark placeholder:text-light-gray focus:border-main-gold focus:ring-2 focus:ring-main-gold/30 focus:outline-none";

const SORT_OPTIONS = [
  { value: "createdAt-desc", label: "Newest First" },
  { value: "createdAt-asc", label: "Oldest First" },
  { value: "price.amount-asc", label: "Price: Low to High" },
  { value: "price.amount-desc", label: "Price: High to Low" },
];

type PriceFieldsProps = {
  minPrice: string;
  maxPrice: string;
  priceError: string;
  onChange: (field: "minPrice" | "maxPrice", value: string) => void;
};

function PriceFields({ minPrice, maxPrice, priceError, onChange }: PriceFieldsProps) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      <div className="relative">
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-3 -translate-y-1/2 text-sm text-medium-gray"
        >
          $
        </span>
        <input
          type="text"
          inputMode="numeric"
          placeholder="Min"
          aria-label="Minimum price"
          aria-invalid={false}
          aria-describedby={priceError ? "price-error" : undefined}
          value={withCommas(minPrice)}
          onChange={(e) => onChange("minPrice", digitsOnly(e.target.value))}
          className={priceInputClass}
        />
      </div>
      <div className="relative">
        <span
          aria-hidden="true"
          className="absolute top-1/2 left-3 -translate-y-1/2 text-sm text-medium-gray"
        >
          $
        </span>
        <input
          type="text"
          inputMode="numeric"
          placeholder="Max"
          aria-label="Maximum price"
          aria-invalid={!!priceError}
          aria-describedby={priceError ? "price-error" : undefined}
          value={withCommas(maxPrice)}
          onChange={(e) => onChange("maxPrice", digitsOnly(e.target.value))}
          className={cn(priceInputClass, !!priceError && "border-destructive")}
        />
      </div>
    </div>
  );
}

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
  const priceRef = useRef<HTMLDivElement>(null);
  const [priceOpen, setPriceOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);

  // Close the desktop price popover on outside click or Escape
  useEffect(() => {
    if (!priceOpen) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!priceRef.current?.contains(event.target as Node)) setPriceOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPriceOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [priceOpen]);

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

  const clearPrice = () => {
    setTyped((prev) => ({ ...prev, minPrice: "", maxPrice: "" }));
    updateParams({ minPrice: "", maxPrice: "" });
  };

  const goToPage = (page: number) => {
    updateParams({ page: page > 1 ? page : "" }, { resetPage: false });
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const count = pagination?.totalCount ?? 0;
  const appliedPriceLabel = priceRangeLabel(urlTyped.minPrice, urlTyped.maxPrice);
  const draftPriceLabel = priceRangeLabel(typed.minPrice, typed.maxPrice);
  const selectFilters: Filter[] = [
    {
      label: "City",
      value: filters.city || ANY,
      options: [
        { value: ANY, label: "All Cities" },
        ...CITIES.map((city) => ({ value: city, label: city })),
      ],
      onChange: (city) => updateParams({ city }),
    },
    {
      label: "Property type",
      value: filters.propertyType || ANY,
      options: [
        { value: ANY, label: "All Types" },
        ...PROPERTY_TYPES.map((type) => ({ value: type, label: capitalize(type) })),
      ],
      onChange: (propertyType) => updateParams({ propertyType }),
    },
  ];
  const activeChips = [
    ...filterChips(selectFilters),
    ...(appliedPriceLabel ? [{ label: appliedPriceLabel, onRemove: clearPrice }] : []),
  ];

  return (
    <div className="min-h-screen bg-off-white">
      <h1 className="sr-only">Properties</h1>

      <div className="container mx-auto px-4 pt-6 pb-10 sm:px-6 sm:pt-8 sm:pb-12">
        <form onSubmit={submitTyped} role="search" className="mb-5 sm:mb-6">
          <FilterBar search={typed.search} onSearch={(search) => setTyped({ ...typed, search })}>
            <FilterSheet
              filters={selectFilters}
              activeCount={activeChips.length}
              invalid={!!priceError}
              resultCount={count}
              canClear={hasActiveFilters}
              onClear={resetFilters}
              open={sheetOpen}
              onOpenChange={setSheetOpen}
            >
              <div>
                <p className="mb-2.5 text-xs font-medium tracking-wide text-medium-gray uppercase">
                  Price range
                </p>
                <PriceFields
                  minPrice={typed.minPrice}
                  maxPrice={typed.maxPrice}
                  priceError={priceError}
                  onChange={(field, value) => setTyped((prev) => ({ ...prev, [field]: value }))}
                />
                {priceError && (
                  <p id="price-error" role="alert" className="mt-2 text-xs text-destructive">
                    {priceError}
                  </p>
                )}
              </div>
            </FilterSheet>

            <FilterSelects filters={selectFilters} />
            <FilterDivider />

            <div ref={priceRef} className="relative hidden shrink-0 md:block">
              <button
                type="button"
                onClick={() => setPriceOpen((open) => !open)}
                aria-expanded={priceOpen}
                aria-controls="price-popover"
                className={cn(
                  "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:ring-2 focus-visible:ring-main-gold/40 focus-visible:outline-none",
                  priceError
                    ? "bg-destructive/10 text-destructive"
                    : draftPriceLabel
                      ? activePillClass
                      : "text-secondary-dark hover:bg-light-section-background hover:text-primary-dark",
                )}
              >
                <span>{draftPriceLabel || "Price"}</span>
                <FiChevronDown
                  aria-hidden="true"
                  className={cn(
                    "h-3.5 w-3.5 opacity-60 transition-transform",
                    priceOpen && "rotate-180",
                  )}
                />
              </button>

              {priceOpen && (
                <div
                  id="price-popover"
                  className="absolute top-full right-0 z-30 mt-2 w-72 rounded-2xl border border-gray-200 bg-pure-white p-4 shadow-lg"
                >
                  <p className="mb-3 text-xs font-medium tracking-wide text-medium-gray uppercase">
                    Price range
                  </p>
                  <PriceFields
                    minPrice={typed.minPrice}
                    maxPrice={typed.maxPrice}
                    priceError={priceError}
                    onChange={(field, value) => setTyped((prev) => ({ ...prev, [field]: value }))}
                  />
                  {priceError && (
                    <p id="price-error" role="alert" className="mt-2.5 text-xs text-destructive">
                      {priceError}
                    </p>
                  )}
                  <div className="mt-3.5 flex items-center justify-between">
                    <button
                      type="button"
                      disabled={!typed.minPrice && !typed.maxPrice}
                      onClick={clearPrice}
                      className="text-xs font-medium text-medium-gray hover:text-primary-dark disabled:opacity-40"
                    >
                      Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setPriceOpen(false)}
                      className={cn(buttonVariants({ size: "sm" }), "rounded-full px-4")}
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}
            </div>
          </FilterBar>

          {priceError && !priceOpen && !sheetOpen && (
            <p role="alert" className="mt-2 px-2 text-xs text-destructive">
              {priceError}
            </p>
          )}

          <FilterChips chips={activeChips} />

          <div className="mt-3 flex items-center justify-between gap-3 text-sm">
            <div className="flex min-w-0 items-center gap-3">
              <p className="truncate text-medium-gray" aria-live="polite">
                {countLabel(count)}
                {filters.city && <span className="hidden sm:inline"> in {filters.city}</span>}
                {isFetching && <span className="ml-2 italic">Updating…</span>}
              </p>
              {hasActiveFilters && <ClearFiltersButton onClick={resetFilters} />}
            </div>

            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <SortSelect
                value={`${filters.sortBy}-${filters.sortOrder}`}
                options={SORT_OPTIONS}
                onChange={(sortBy, sortOrder) => {
                  const isDefault =
                    sortBy === SORT_DEFAULTS.sortBy && sortOrder === SORT_DEFAULTS.sortOrder;
                  updateParams(isDefault ? { sortBy: "", sortOrder: "" } : { sortBy, sortOrder });
                }}
              />
              <LayoutToggle viewMode={viewMode} onChange={setViewMode} className="hidden sm:flex" />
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
                    ? "-mx-4 grid grid-cols-1 divide-y divide-gray-200 sm:mx-0 sm:grid-cols-2 sm:gap-6 sm:divide-y-0 lg:grid-cols-3"
                    : "-mx-4 divide-y divide-gray-200 sm:mx-0 sm:space-y-6 sm:divide-y-0"
                }
              >
                {properties.map((property) => (
                  <PropertyCard
                    key={property._id}
                    property={property}
                    viewMode={viewMode}
                    flushOnMobile
                  />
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

function pageItems(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, 4, "...", total];
  if (current >= total - 2) return [1, "...", total - 3, total - 2, total - 1, total];
  return [1, "...", current - 1, current, current + 1, "...", total];
}

function Pager({ pagination, onPage }: PagerProps) {
  const { currentPage, totalPages, hasPrevPage, hasNextPage } = pagination;
  if (totalPages <= 1) return null;

  const arrow =
    "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-secondary-dark transition-colors hover:bg-main-gold/12 hover:text-primary-dark focus-visible:ring-2 focus-visible:ring-main-gold/40 focus-visible:outline-none disabled:pointer-events-none disabled:opacity-30";

  return (
    <nav
      aria-label="Pagination"
      className="-mx-4 mt-0 flex items-center justify-center gap-1 border-t border-gray-200 px-4 pt-6 sm:mx-0 sm:mt-10 sm:gap-1.5 sm:border-t-0 sm:px-0 sm:pt-0"
    >
      <button
        type="button"
        onClick={() => onPage(currentPage - 1)}
        disabled={!hasPrevPage}
        aria-label="Previous page"
        className={arrow}
      >
        <FiChevronLeft className="h-4 w-4" aria-hidden="true" />
      </button>
      {pageItems(currentPage, totalPages).map((item, idx) =>
        item === "..." ? (
          <span
            key={`gap-${idx}`}
            aria-hidden="true"
            className="inline-flex h-9 w-5 items-center justify-center text-sm text-light-gray select-none"
          >
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            onClick={() => onPage(item)}
            aria-current={item === currentPage ? "page" : undefined}
            aria-label={`Page ${item}`}
            className={cn(
              "inline-flex h-9 min-w-9 shrink-0 items-center justify-center rounded-full px-2 text-sm tabular-nums transition-colors focus-visible:ring-2 focus-visible:ring-main-gold/40 focus-visible:outline-none",
              item === currentPage
                ? "bg-main-gold font-semibold text-primary-dark"
                : "font-medium text-medium-gray hover:bg-main-gold/12 hover:text-primary-dark",
            )}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        onClick={() => onPage(currentPage + 1)}
        disabled={!hasNextPage}
        aria-label="Next page"
        className={arrow}
      >
        <FiChevronRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </nav>
  );
}
