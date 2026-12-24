"use client";

import { Suspense, useEffect, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { FiGrid, FiPlus, FiStar } from "react-icons/fi";
import { PROPERTY_STATUSES, PROPERTY_TYPES } from "@sunrise/shared";
import { cn } from "cn";
import { capitalize, formatPrice, primaryImage, statusLabel } from "@/lib/format";
import { useLastPage } from "@/lib/use-last-page";
import { useSearchInput } from "@/lib/use-search-input";
import { useStoredState } from "@/lib/stored-state";
import { useAdminProperties } from "@/queries/properties";
import { rememberListQuery } from "@/components/BackLink";
import { Pager } from "@/components/Pager";
import { AdminPropertyCard, AdminPropertyCardSkeleton } from "@/components/admin/AdminPropertyCard";
import { PropertyActions } from "@/components/admin/PropertyActions";
import { LoadError } from "@/components/admin/LoadError";
import { PropertyPhoto } from "@/components/PropertyPhoto";
import {
  ClearFiltersButton,
  countLabel,
  FilterBar,
  FilterBarSkeleton,
  FilterChips,
  filterChips,
  FilterSelects,
  FilterSheet,
  LayoutToggle,
  SortSelect,
  type Filter,
} from "@/components/properties/filters";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
const SORT_OPTIONS = [
  { value: "createdAt-desc", label: "Newest First" },
  { value: "createdAt-asc", label: "Oldest First" },
  { value: "views-desc", label: "Most Viewed" },
  { value: "price.amount-desc", label: "Price: High to Low" },
  { value: "price.amount-asc", label: "Price: Low to High" },
  { value: "name-asc", label: "Name: A to Z" },
  { value: "name-desc", label: "Name: Z to A" },
];

export default function AdminPropertiesPage() {
  // useSearchParams needs a Suspense boundary for the static build
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-primary-dark">Properties</h1>
          <p className="mt-1 text-medium-gray">Manage all property listings</p>
        </div>
        <Link href="/admin/properties/create" className={buttonVariants()}>
          <FiPlus />
          Add Property
        </Link>
      </div>

      <Suspense
        fallback={
          <>
            <FilterBarSkeleton />
            <PropertiesSkeleton />
          </>
        }
      >
        <AdminProperties />
      </Suspense>
    </div>
  );
}

function PropertiesSkeleton({ viewMode = "grid" }: { viewMode?: "grid" | "list" }) {
  return viewMode === "grid" ? (
    <div className="-mx-4 grid grid-cols-1 divide-y divide-gray-200 sm:mx-0 sm:gap-6 sm:divide-y-0 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }, (_, i) => (
        <AdminPropertyCardSkeleton key={i} />
      ))}
    </div>
  ) : (
    <div className="space-y-4 surface p-4">
      {Array.from({ length: 8 }, (_, i) => (
        <Skeleton key={i} className="h-10" />
      ))}
    </div>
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

  const [searchInput, setSearchInput] = useSearchInput(filters.search, (search) =>
    updateFilters({ search }),
  );

  const params = {
    ...filters,
    limit: PAGE_SIZE,
    search: filters.search || undefined,
    propertyType: filters.propertyType === "all" ? undefined : filters.propertyType,
    isFeatured: filters.isFeatured === "all" ? undefined : filters.isFeatured,
  };
  // Placeholder data means the filters or page changed; background refreshes stay silent
  const { data, isPending, isPlaceholderData, error, refetch } = useAdminProperties(params);
  const properties = data?.properties ?? [];
  const pagination = data?.pagination;

  const count = pagination?.totalCount ?? 0;

  const selectFilters: Filter[] = [
    {
      label: "Status",
      value: filters.status,
      options: [
        { value: "all", label: "All Status" },
        ...PROPERTY_STATUSES.map((status) => ({ value: status, label: statusLabel(status) })),
      ],
      onChange: (status) => updateFilters({ status }),
    },
    {
      label: "Property type",
      value: filters.propertyType,
      options: [
        { value: "all", label: "All Types" },
        ...PROPERTY_TYPES.map((type) => ({ value: type, label: capitalize(type) })),
      ],
      onChange: (propertyType) => updateFilters({ propertyType }),
    },
    {
      label: "Featured",
      value: filters.isFeatured,
      options: [
        { value: "all", label: "All Properties" },
        { value: "true", label: "Featured Only" },
        { value: "false", label: "Non-Featured" },
      ],
      onChange: (isFeatured) => updateFilters({ isFeatured }),
    },
  ];
  const activeChips = filterChips(selectFilters);
  const isFiltered = !!filters.search || activeChips.length > 0;

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    updateFilters({ search: searchInput.trim() });
  };
  const resetFilters = () => {
    setSearchInput("");
    window.history.pushState(null, "", window.location.pathname);
  };
  useLastPage(Number(filters.page), isPlaceholderData ? undefined : pagination?.totalPages);

  const goToPage = (page: number) => {
    updateFilters({ page: String(page) }, { resetPage: false });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <form onSubmit={submitSearch} role="search">
        <FilterBar search={searchInput} onSearch={setSearchInput}>
          <FilterSheet
            filters={selectFilters}
            activeCount={activeChips.length}
            resultCount={count}
            canClear={isFiltered}
            onClear={resetFilters}
          />
          <FilterSelects filters={selectFilters} />
        </FilterBar>

        <FilterChips chips={activeChips} />

        <div className="mt-3 flex items-center justify-between gap-3 text-sm">
          <div className="flex min-w-0 items-center gap-3">
            <p className="truncate text-medium-gray" aria-live="polite">
              {isPending ? "Loading..." : data && countLabel(count)}
              {isPlaceholderData && <span className="ml-2 italic">Updating…</span>}
            </p>
            {isFiltered && <ClearFiltersButton onClick={resetFilters} />}
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <SortSelect
              value={`${filters.sortBy}-${filters.sortOrder}`}
              options={SORT_OPTIONS}
              onChange={(sortBy, sortOrder) => updateFilters({ sortBy, sortOrder })}
            />
            <LayoutToggle viewMode={viewMode} onChange={setViewMode} listLabel="Table view" />
          </div>
        </div>
      </form>

      {isPending ? (
        <PropertiesSkeleton viewMode={viewMode} />
      ) : !data ? (
        <LoadError title="Couldn't load the properties" error={error} retry={() => refetch()} />
      ) : properties.length === 0 ? (
        <div className="surface py-12 text-center">
          <FiGrid className="mx-auto mb-4 h-16 w-16 text-medium-gray" />
          <h2 className="mb-2 text-lg font-semibold text-primary-dark">No Properties Found</h2>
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
            "-mx-4 grid grid-cols-1 divide-y divide-gray-200 sm:mx-0 sm:gap-6 sm:divide-y-0 md:grid-cols-2 lg:grid-cols-3",
            isPlaceholderData && "opacity-60",
          )}
        >
          {properties.map((property) => (
            <AdminPropertyCard key={property._id} property={property} />
          ))}
        </div>
      ) : (
        <div className={cn("surface", isPlaceholderData && "opacity-60")}>
          <Table className="min-w-[960px]">
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Property</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Views</TableHead>
                <TableHead className="pr-4">Status and actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {properties.map((property) => (
                <TableRow key={property._id}>
                  <TableCell className="pl-4">
                    <Link
                      href={`/admin/properties/${property._id}/view`}
                      className="group flex items-center gap-3"
                    >
                      <PropertyPhoto
                        url={primaryImage(property)?.url}
                        loading="lazy"
                        className="h-12 w-16 shrink-0 rounded-md object-cover"
                      />
                      <span className="min-w-0">
                        <span className="flex items-center gap-1.5 font-semibold text-primary-dark group-hover:underline">
                          {property.name}
                          {property.isFeatured && (
                            <FiStar
                              role="img"
                              aria-label="Featured"
                              className="h-3.5 w-3.5 shrink-0 fill-main-gold text-dark-gold"
                            />
                          )}
                        </span>
                        <span className="block text-xs text-medium-gray">
                          {property.location?.city}, {property.location?.country}
                        </span>
                      </span>
                    </Link>
                  </TableCell>
                  <TableCell className="text-medium-gray">
                    {capitalize(property.propertyType)}
                  </TableCell>
                  <TableCell className="font-semibold text-gold-text">
                    {formatPrice(property.price)}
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

      {pagination && <Pager pagination={pagination} onPage={goToPage} className="-mt-6" />}
    </>
  );
}
