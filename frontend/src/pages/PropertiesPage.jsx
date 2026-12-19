import { useState, useEffect, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FiSearch, FiGrid, FiList, FiMapPin, FiHome } from "react-icons/fi";
import { motion } from "motion/react";

import PropertyService from "services/propertyService";
import PropertyCard from "components/public/PropertyCard";
import PropertyModal from "components/public/PropertyModal";

const PAGE_SIZE = 12;
const CITIES = ["Dubai", "Los Angeles", "Miami"];
const PROPERTY_TYPES = [
  "house",
  "apartment",
  "condo",
  "townhouse",
  "villa",
  "studio",
  "commercial",
  "land",
];
const SORT_DEFAULTS = { sortBy: "createdAt", sortOrder: "desc" };
// Typed fields wait for a pause before updating the URL (and the results)
const TYPED_FIELDS = ["search", "minPrice", "maxPrice"];

const inputClass =
  "w-full px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold text-sm sm:text-base bg-white";

const PropertiesPage = () => {
  const navigate = useNavigate();
  // The URL is the single source of truth for filters, so links, back/forward
  // and shared URLs all show the same results
  const [searchParams, setSearchParams] = useSearchParams();
  const queryKey = searchParams.toString();
  const filters = {
    city: "",
    propertyType: "",
    ...SORT_DEFAULTS,
    ...Object.fromEntries(searchParams),
  };

  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [viewMode, setViewMode] = useState("grid");
  const resultsRef = useRef(null);

  const urlTyped = Object.fromEntries(
    TYPED_FIELDS.map((key) => [key, searchParams.get(key) || ""])
  );
  const [typed, setTyped] = useState(urlTyped);

  const updateParams = (changes, { resetPage = true } = {}) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      for (const [key, value] of Object.entries(changes)) {
        if (value === "" || value == null) next.delete(key);
        else next.set(key, value);
      }
      if (resetPage) next.delete("page");
      return next;
    });
  };

  // Load whenever the URL changes
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError(false);
    PropertyService.getAllProperties({
      limit: PAGE_SIZE,
      ...SORT_DEFAULTS,
      ...Object.fromEntries(new URLSearchParams(queryKey)),
    })
      .then((response) => {
        if (cancelled) return;
        setProperties(response.data.properties);
        setPagination(response.data.pagination);
      })
      .catch((error) => {
        console.error("Failed to load properties:", error);
        if (!cancelled) setLoadError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [queryKey, reloadToken]);

  // Keep the inputs in step when the URL changes from outside (links, reset, back)
  const urlTypedKey = TYPED_FIELDS.map((key) => urlTyped[key]).join("\u0000");
  useEffect(() => {
    const [search, minPrice, maxPrice] = urlTypedKey.split("\u0000");
    setTyped((prev) => {
      const fromUrl = { search, minPrice, maxPrice };
      const same = TYPED_FIELDS.every((key) => prev[key].trim() === fromUrl[key]);
      return same ? prev : fromUrl;
    });
  }, [urlTypedKey]);

  // Push typed values to the URL after a short pause
  const typedKey = TYPED_FIELDS.map((key) => typed[key].trim()).join("\u0000");
  useEffect(() => {
    const timer = setTimeout(() => {
      const [search, minPrice, maxPrice] = typedKey.split("\u0000");
      if (typedKey !== urlTypedKey) {
        updateParams({ search, minPrice, maxPrice });
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [typedKey, urlTypedKey]);

  const submitTyped = (event) => {
    event.preventDefault();
    updateParams(
      Object.fromEntries(TYPED_FIELDS.map((key) => [key, typed[key].trim()]))
    );
  };

  const hasActiveFilters = TYPED_FIELDS.concat(["city", "propertyType"]).some(
    (key) => searchParams.get(key)
  );

  const resetFilters = () => {
    setTyped({ search: "", minPrice: "", maxPrice: "" });
    setSearchParams({});
  };

  const handlePageChange = (newPage) => {
    updateParams({ page: newPage > 1 ? newPage : "" }, { resetPage: false });
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const renderPagination = () => {
    if (!pagination.totalPages || pagination.totalPages <= 1) return null;

    const pages = [];
    const maxVisiblePages = 5;
    const start = Math.max(
      1,
      Math.min(
        pagination.currentPage - Math.floor(maxVisiblePages / 2),
        pagination.totalPages - maxVisiblePages + 1
      )
    );
    const end = Math.min(pagination.totalPages, start + maxVisiblePages - 1);

    for (let i = start; i <= end; i++) {
      const isCurrent = i === pagination.currentPage;
      pages.push(
        <button
          key={i}
          type="button"
          onClick={() => handlePageChange(i)}
          aria-current={isCurrent ? "page" : undefined}
          aria-label={`Page ${i}`}
          className={`px-3 sm:px-4 py-2 rounded-lg text-sm sm:text-base ${
            isCurrent
              ? "bg-main-gold text-pure-white"
              : "bg-pure-white text-medium-gray hover:bg-light-section-background"
          }`}
        >
          {i}
        </button>
      );
    }

    return (
      <nav
        aria-label="Pagination"
        className="flex flex-wrap justify-center items-center gap-1 sm:gap-2 mt-6 sm:mt-8 px-4"
      >
        {pagination.hasPrevPage && (
          <button
            type="button"
            onClick={() => handlePageChange(pagination.currentPage - 1)}
            className="px-3 sm:px-4 py-2 bg-pure-white text-medium-gray rounded-lg hover:bg-light-section-background text-sm sm:text-base"
          >
            Previous
          </button>
        )}
        {pages}
        {pagination.hasNextPage && (
          <button
            type="button"
            onClick={() => handlePageChange(pagination.currentPage + 1)}
            className="px-3 sm:px-4 py-2 bg-pure-white text-medium-gray rounded-lg hover:bg-light-section-background text-sm sm:text-base"
          >
            Next
          </button>
        )}
      </nav>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3, ease: "easeIn" }}
      className="min-h-screen bg-off-white"
    >
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-ocean-blue to-teal-turquoise text-pure-white py-12 sm:py-16 lg:py-20">
        <div className="container mx-auto px-4 sm:px-6 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-[Playfair_Display] mb-3 sm:mb-4">
            Discover Your Dream Property
          </h1>
          <p className="text-lg sm:text-xl text-gray-100 max-w-2xl mx-auto mb-4 sm:mb-6 px-4">
            Explore our exclusive collection of luxury properties in the world's
            most desirable coastal destinations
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
        {/* Filters */}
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

            <select
              aria-label="City"
              value={filters.city}
              onChange={(e) => updateParams({ city: e.target.value })}
              className={inputClass}
            >
              <option value="">All Cities</option>
              {CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>

            <select
              aria-label="Property type"
              value={filters.propertyType}
              onChange={(e) => updateParams({ propertyType: e.target.value })}
              className={inputClass}
            >
              <option value="">All Types</option>
              {PROPERTY_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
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

            <select
              aria-label="Sort by"
              value={`${filters.sortBy}-${filters.sortOrder}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split("-");
                const isDefault =
                  sortBy === SORT_DEFAULTS.sortBy &&
                  sortOrder === SORT_DEFAULTS.sortOrder;
                updateParams(
                  isDefault ? { sortBy: "", sortOrder: "" } : { sortBy, sortOrder }
                );
              }}
              className={inputClass}
            >
              <option value="createdAt-desc">Newest First</option>
              <option value="createdAt-asc">Oldest First</option>
              <option value="price.amount-asc">Price: Low to High</option>
              <option value="price.amount-desc">Price: High to Low</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-medium-gray text-sm sm:text-base" aria-live="polite">
              {loading
                ? "Searching..."
                : `${pagination.totalCount || 0} ${
                    pagination.totalCount === 1 ? "property" : "properties"
                  } found`}
              {filters.city && (
                <span className="ml-2 text-main-gold">in {filters.city}</span>
              )}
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
                {[
                  { mode: "grid", Icon: FiGrid, label: "Grid view" },
                  { mode: "list", Icon: FiList, label: "List view" },
                ].map(({ mode, Icon, label }) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setViewMode(mode)}
                    aria-label={label}
                    aria-pressed={viewMode === mode}
                    className={`p-2.5 ${
                      viewMode === mode
                        ? "bg-main-gold text-pure-white"
                        : "bg-pure-white text-medium-gray hover:bg-gray-50"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </form>

        <div ref={resultsRef} className="scroll-mt-24">
          {/* Loading State */}
          {loading && (
            <div className="flex items-center justify-center h-48 sm:h-64">
              <div className="w-6 h-6 sm:w-8 sm:h-8 border-2 border-main-gold border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}

          {/* Error State */}
          {!loading && loadError && (
            <div className="text-center py-12 sm:py-16 px-4">
              <p className="text-primary-dark font-semibold mb-4">
                We couldn't load properties right now.
              </p>
              <button
                type="button"
                onClick={() => setReloadToken((n) => n + 1)}
                className="bg-main-gold hover:bg-dark-gold text-pure-white px-6 py-3 rounded-lg font-medium transition-colors"
              >
                Try again
              </button>
            </div>
          )}

          {/* Properties Grid */}
          {!loading && !loadError && properties.length > 0 && (
            <>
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
                    onClick={() => setSelectedProperty(property)}
                  />
                ))}
              </div>

              {renderPagination()}
            </>
          )}

          {/* Empty State */}
          {!loading && !loadError && properties.length === 0 && (
            <div className="text-center py-12 sm:py-16 px-4">
              <FiHome className="w-12 h-12 sm:w-16 sm:h-16 text-medium-gray mx-auto mb-4" />
              <h2 className="text-lg sm:text-xl font-semibold text-primary-dark mb-2">
                No Properties Found
              </h2>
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
                <button
                  type="button"
                  onClick={() => navigate("/contact")}
                  className="bg-pure-white text-main-gold border border-main-gold hover:bg-main-gold hover:text-pure-white px-6 py-3 rounded-lg font-medium transition-colors text-sm sm:text-base"
                >
                  Contact Us
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Property Modal */}
      {selectedProperty && (
        <PropertyModal
          property={selectedProperty}
          onClose={() => setSelectedProperty(null)}
        />
      )}
    </motion.div>
  );
};

export default PropertiesPage;
