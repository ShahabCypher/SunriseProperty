import { useState } from "react";
import { useNavigate, createSearchParams } from "react-router-dom";

const SearchForm = () => {
  const [city, setCity] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();
    const params = Object.fromEntries(
      Object.entries({ city, propertyType, minPrice }).filter(([, v]) => v)
    );
    navigate({ pathname: "/properties", search: `${createSearchParams(params)}` });
  };

  return (
    <div className="w-full max-w-6xl mx-auto">
      <form
        onSubmit={handleSubmit}
        role="search"
        className="bg-pure-white/90 sm:bg-off-white/75 backdrop-blur-md rounded-2xl lg:rounded-3xl p-4 sm:p-6 lg:p-8 shadow-2xl border border-white/20"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {/* Location Select */}
          <div className="space-y-2 sm:space-y-3">
            <label
              htmlFor="location"
              className="block text-sm sm:text-base font-medium text-secondary-dark"
            >
              Luxury Location
            </label>
            <select
              name="location"
              id="location"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full border-2 border-light-gold/35 focus:border-light-gold focus:ring-2 focus:ring-light-gold/20 focus:shadow-[0_0_8px_rgba(212,175,55,0.3)] rounded-lg px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base bg-white transition-all duration-300 outline-none"
            >
              <option value="">Select City</option>
              <option value="Miami">🏖️ Miami, FL</option>
              <option value="Los Angeles">🌴 Los Angeles, CA</option>
              <option value="Dubai">🏝️ Dubai, UAE</option>
            </select>
          </div>

          {/* Property Type Select */}
          <div className="space-y-2 sm:space-y-3">
            <label
              htmlFor="propertyType"
              className="block text-sm sm:text-base font-medium text-secondary-dark"
            >
              Property Type
            </label>
            <select
              name="propertyType"
              id="propertyType"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              className="w-full border-2 border-light-gold/35 focus:border-light-gold focus:ring-2 focus:ring-light-gold/20 focus:shadow-[0_0_8px_rgba(212,175,55,0.3)] rounded-lg px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base bg-white transition-all duration-300 outline-none"
            >
              <option value="">All Luxury Types</option>
              <option value="house">House</option>
              <option value="apartment">Apartment</option>
              <option value="condo">Condo</option>
              <option value="townhouse">Townhouse</option>
              <option value="villa">Villa</option>
              <option value="studio">Studio</option>
              <option value="commercial">Commercial</option>
              <option value="land">Land</option>
            </select>
          </div>

          {/* Price Range Select */}
          <div className="space-y-2 sm:space-y-3 sm:col-span-2 lg:col-span-1">
            <label
              htmlFor="priceRange"
              className="block text-sm sm:text-base font-medium text-secondary-dark"
            >
              Price Range
            </label>
            <select
              name="priceRange"
              id="priceRange"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full border-2 border-light-gold/35 focus:border-light-gold focus:ring-2 focus:ring-light-gold/20 focus:shadow-[0_0_8px_rgba(212,175,55,0.3)] rounded-lg px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base bg-white transition-all duration-300 outline-none"
            >
              <option value="">Luxury Budget</option>
              <option value="20000000">$20M+</option>
              <option value="50000000">$50M+</option>
              <option value="100000000">$100M+</option>
              <option value="150000000">$150M+</option>
            </select>
          </div>
        </div>

        {/* Search Button */}
        <div className="mt-6 sm:mt-8 flex justify-center">
          <button
            type="submit"
            className="w-full sm:w-auto bg-gradient-to-r from-light-gold to-dark-gold text-white text-sm sm:text-base lg:text-lg font-bold px-6 sm:px-8 lg:px-12 py-3 sm:py-4 rounded-lg transform hover:translate-y-[-3px] hover:shadow-xl transition-all duration-300 ease-in-out min-w-[200px]"
          >
            Explore Properties
          </button>
        </div>
      </form>
    </div>
  );
};

export default SearchForm;
