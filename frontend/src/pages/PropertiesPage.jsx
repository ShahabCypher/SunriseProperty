import { useState, useEffect, useRef } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import {
  FiSearch,
  FiFilter,
  FiGrid,
  FiList,
  FiMapPin,
  FiHome,
} from "react-icons/fi";
import { motion } from "motion/react";

import PropertyService from "services/propertyService";
import PropertyCard from "components/public/PropertyCard";
import PropertyModal from "components/public/PropertyModal";

const PropertiesPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [properties, setProperties] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [viewMode, setViewMode] = useState("grid");

  const initialFilters = {
    search: "",
    city: location.state?.filterCity || "",
    propertyType: "",
    minPrice: "",
    maxPrice: "",
    sortBy: "createdAt",
    sortOrder: "desc",
    page: 1,
    limit: 12,
  };

  const [searchParams, setSearchParams] = useSearchParams();
  searchParams.forEach((value, key) => {
    initialFilters[key] = value;
  });

  const [filters, setFilters] = useState(initialFilters);
  const isLoadingRef = useRef(false);

  const resetFilterHandler = () => {
    const defaultFilters = {
      search: "",
      city: location.state?.filterCity || "",
      propertyType: "",
      minPrice: "",
      maxPrice: "",
      sortBy: "createdAt",
      sortOrder: "desc",
      page: 1,
      limit: 12,
    };
    setFilters(defaultFilters);
    setSearchParams({});

    loadProperties(false, defaultFilters);
  };

  const cities = ["Los Angeles", "Dubai", "Miami"];
  const propertyTypes = [
    "house",
    "apartment",
    "condo",
    "townhouse",
    "villa",
    "studio",
  ];

  // Handle city filter from location state
  useEffect(() => {
    if (location.state?.filterCity) {
      setFilters((prev) => ({
        ...prev,
        city: location.state.filterCity,
      }));
    }
  }, [location.state]);

  useEffect(() => {
    loadProperties();
  }, []);

  const searchHandler = () => {
    setFilters((prev) => ({ ...prev, page: 1 }));
    const updatedFilters = { ...filters, page: 1 };
    loadProperties(false, updatedFilters);
  };

  const loadProperties = async (noFilter = false, customFilters = null) => {
    // Prevent multiple simultaneous requests
    if (isLoadingRef.current) return;

    isLoadingRef.current = true;
    setLoading(true);
    try {
      let cleanFilters = {};
      if (!noFilter) {
        const filtersToUse = customFilters || filters;
        cleanFilters = Object.fromEntries(
          Object.entries(filtersToUse).filter(([_key, value]) => value !== "")
        );
      }

      const response = await PropertyService.getAllProperties(cleanFilters);
      setProperties(response.data.properties);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error("Failed to load properties:", error);
    } finally {
      setLoading(false);
      isLoadingRef.current = false;
    }
  };

  const handleFilterChange = (key, value) => {
    if (key === "byOrder") {
      setFilters((prev) => ({
        ...prev,
        ...value,
        page: 1,
      }));

      const { sortBy, sortOrder } = value;
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set("sortBy", sortBy);
        next.set("sortOrder", sortOrder);
        return next;
      });
    } else {
      setFilters((prev) => ({
        ...prev,
        [key]: value,
        page: 1,
      }));

      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        if (value === "") {
          next.delete(key);
        } else {
          next.set(key, value);
        }
        return next;
      });
    }
  };

  const handlePropertyClick = (property) => {
    setSelectedProperty(property);
    setShowModal(true);
  };

  const handlePageChange = (newPage) => {
    setFilters((prev) => ({ ...prev, page: newPage }));
    const updatedFilters = { ...filters, page: newPage };
    loadProperties(false, updatedFilters);
  };

  const renderPagination = () => {
    if (!pagination.totalPages || pagination.totalPages <= 1) return null;

    const pages = [];
    const maxVisiblePages = 5;
    const start = Math.max(
      1,
      pagination.currentPage - Math.floor(maxVisiblePages / 2)
    );
    const end = Math.min(pagination.totalPages, start + maxVisiblePages - 1);

    for (let i = start; i <= end; i++) {
      pages.push(
        <button
          key={i}
          onClick={() => handlePageChange(i)}
          className={`px-3 sm:px-4 py-2 rounded-lg text-sm sm:text-base ${
            i === pagination.currentPage
              ? "bg-main-gold text-pure-white"
              : "bg-pure-white text-medium-gray hover:bg-light-section-background"
          }`}
        >
          {i}
        </button>
      );
    }

    return (
      <div className="flex justify-center items-center space-x-1 sm:space-x-2 mt-6 sm:mt-8 px-4">
        {pagination.currentPage > 1 && (
          <button
            onClick={() => handlePageChange(pagination.currentPage - 1)}
            className="px-3 sm:px-4 py-2 bg-pure-white text-medium-gray rounded-lg hover:bg-light-section-background text-sm sm:text-base"
          >
            Previous
          </button>
        )}
        {pages}
        {pagination.currentPage < pagination.totalPages && (
          <button
            onClick={() => handlePageChange(pagination.currentPage + 1)}
            className="px-3 sm:px-4 py-2 bg-pure-white text-medium-gray rounded-lg hover:bg-light-section-background text-sm sm:text-base"
          >
            Next
          </button>
        )}
      </div>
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
          {location.state?.filterCity && (
            <div className="inline-flex items-center bg-main-gold text-primary-dark px-4 sm:px-6 py-2 rounded-full font-medium text-sm sm:text-base">
              <FiMapPin className="w-3 h-3 sm:w-4 sm:h-4 mr-2" />
              Showing properties in {location.state.filterCity}
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Filters */}
        <div className="bg-pure-white rounded-lg shadow-md border border-gray-200 p-4 sm:p-6 mb-6 sm:mb-8">
          {/* Mobile filter header */}
          <div className="flex items-center justify-between mb-4 sm:hidden">
            <h3 className="text-lg font-semibold text-primary-dark">Filters</h3>
            <FiFilter className="w-5 h-5 text-medium-gray" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-4">
            {/* Search */}
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-medium-gray w-4 h-4" />
              <input
                type="text"
                placeholder="Search properties..."
                value={filters.search}
                onChange={(e) => handleFilterChange("search", e.target.value)}
                className="w-full pl-10 pr-4 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold text-sm sm:text-base"
              />
            </div>

            {/* City Filter */}
            <select
              value={filters.city}
              onChange={(e) => handleFilterChange("city", e.target.value)}
              className="px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold text-sm sm:text-base"
            >
              <option value="">All Cities</option>
              {cities.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>

            {/* Type Filter */}
            <select
              value={filters.propertyType}
              onChange={(e) =>
                handleFilterChange("propertyType", e.target.value)
              }
              className="px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold text-sm sm:text-base"
            >
              <option value="">All Types</option>
              {propertyTypes.map((type) => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-4">
            <input
              type="number"
              placeholder="Min Price"
              value={filters.minPrice}
              onChange={(e) => handleFilterChange("minPrice", e.target.value)}
              className="px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold text-sm sm:text-base"
            />
            <input
              type="number"
              placeholder="Max Price"
              value={filters.maxPrice}
              onChange={(e) => handleFilterChange("maxPrice", e.target.value)}
              className="px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold text-sm sm:text-base"
            />

            {/* Sort */}
            <select
              value={`${filters.sortBy}-${filters.sortOrder}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split("-");
                handleFilterChange("byOrder", { sortBy, sortOrder });
              }}
              className="px-3 py-2 sm:py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold text-sm sm:text-base"
            >
              <option value="createdAt-desc">Newest First</option>
              <option value="createdAt-asc">Oldest First</option>
              <option value="price.amount-asc">Price: Low to High</option>
              <option value="price.amount-desc">Price: High to Low</option>
            </select>
          </div>

          {/* View Mode Toggle */}
          <div className="flex flex-row items-center justify-between sm:justify-start flex-wrap gap-3 w-full">
            <div className="text-medium-gray text-sm sm:text-base">
              {pagination.totalCount || 0} properties found
              {filters.city && (
                <span className="ml-2 text-main-gold">in {filters.city}</span>
              )}
            </div>
            <div className="hidden sm:flex items-center border border-gray-300 rounded-lg overflow-hidden self-start sm:self-auto *:disabled:opacity-50 *:disabled:cursor-not-allowed">
              <button
                onClick={() => setViewMode("grid")}
                disabled={loading}
                className={`p-2 sm:p-4 ${
                  viewMode === "grid"
                    ? "bg-main-gold text-pure-white"
                    : "bg-pure-white text-medium-gray hover:bg-gray-50"
                }`}
              >
                <FiGrid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                disabled={loading}
                className={`p-2 sm:p-4 ${
                  viewMode === "list"
                    ? "bg-main-gold text-pure-white"
                    : "bg-pure-white text-medium-gray hover:bg-gray-50"
                }`}
              >
                <FiList className="w-4 h-4" />
              </button>
            </div>
            <div>
              <button
                onClick={() => resetFilterHandler()}
                disabled={loading}
                className="bg-main-gold hover:bg-dark-gold text-pure-white px-5 sm:px-8 py-3 rounded-lg font-medium transition-colors text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Reset Filters
              </button>
            </div>
            <div className="w-full sm:w-auto sm:flex-grow">
              <button
                onClick={() => searchHandler()}
                disabled={loading}
                className="w-full bg-main-gold hover:bg-dark-gold text-pure-white px-6 py-3 rounded-lg font-medium transition-colors text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Search
              </button>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex items-center justify-center h-48 sm:h-64">
            <div className="w-6 h-6 sm:w-8 sm:h-8 border-2 border-main-gold border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}

        {/* Properties Grid */}
        {!loading && properties.length > 0 && (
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
                  onClick={() => handlePropertyClick(property)}
                />
              ))}
            </div>

            {renderPagination()}
          </>
        )}

        {/* Empty State */}
        {!loading && properties.length === 0 && (
          <div className="text-center py-12 sm:py-16 px-4">
            <FiHome className="w-12 h-12 sm:w-16 sm:h-16 text-medium-gray mx-auto mb-4" />
            <h3 className="text-lg sm:text-xl font-semibold text-primary-dark mb-2">
              No Properties Found
            </h3>
            <p className="text-medium-gray mb-6 text-sm sm:text-base">
              Try adjusting your search criteria to find more properties.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-sm mx-auto">
              <button
                onClick={() => navigate("/locations")}
                className="bg-main-gold hover:bg-dark-gold text-pure-white px-6 py-3 rounded-lg font-medium transition-colors text-sm sm:text-base"
              >
                Explore Locations
              </button>
              <button
                onClick={() => navigate("/contact")}
                className="bg-pure-white text-main-gold border border-main-gold hover:bg-main-gold hover:text-pure-white px-6 py-3 rounded-lg font-medium transition-colors text-sm sm:text-base"
              >
                Contact Us
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Property Modal */}
      {showModal && selectedProperty && (
        <PropertyModal
          property={selectedProperty}
          onClose={() => {
            setShowModal(false);
            setSelectedProperty(null);
          }}
        />
      )}
    </motion.div>
  );
};

export default PropertiesPage;
