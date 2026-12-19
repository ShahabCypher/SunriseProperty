import { useState } from "react";
import { FiX } from "react-icons/fi";
import { useAdmin } from "hooks/useAdmin";
import { getImageSrc } from "utils/imageUrl";

const MAX_IMAGES = 10;

const PropertyForm = ({ property = null, onSuccess, onCancel }) => {
  const {
    createProperty,
    updateProperty,
    addPropertyImages,
    removePropertyImage,
    isAdmin,
    loading,
    error: submitError,
  } = useAdmin();

  const [formData, setFormData] = useState({
    name: property?.name || "",
    description: property?.description || "",
    propertyType: property?.propertyType || "house",
    status: property?.status || "available",
    price: {
      amount: property?.price?.amount ?? "",
      currency: property?.price?.currency || "USD",
    },
    location: {
      address: property?.location?.address || "",
      city: property?.location?.city || "",
      country: property?.location?.country || "",
      coordinates: {
        latitude: property?.location?.coordinates?.coordinates
          ? property.location.coordinates.coordinates[1]
          : property?.location?.coordinates?.latitude ?? "",
        longitude: property?.location?.coordinates?.coordinates
          ? property.location.coordinates.coordinates[0]
          : property?.location?.coordinates?.longitude ?? "",
      },
    },
    details: {
      bedrooms: property?.details?.bedrooms ?? "",
      bathrooms: property?.details?.bathrooms ?? "",
      area: {
        value: property?.details?.area?.value ?? "",
        unit: property?.details?.area?.unit || "sqft",
      },
      buildYear: property?.details?.buildYear ?? "",
    },
    features: property?.features?.join(", ") || "",
    isFeatured: property?.isFeatured || false,
  });

  const [newImageUrls, setNewImageUrls] = useState([]);
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [imageUrlError, setImageUrlError] = useState("");
  const [existingImages, setExistingImages] = useState(property?.images || []);
  const [removedImageIds, setRemovedImageIds] = useState([]);
  const [errors, setErrors] = useState({});

  const propertyTypes = [
    "house",
    "apartment",
    "condo",
    "townhouse",
    "villa",
    "studio",
    "commercial",
    "land",
  ];

  const statusOptions = [
    "available",
    "sold",
    "rented",
    "pending",
    "off-market",
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name.includes(".")) {
      const [parent, child, grandchild] = name.split(".");
      setFormData((prev) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: grandchild
            ? {
                ...prev[parent][child],
                [grandchild]: type === "checkbox" ? checked : value,
              }
            : type === "checkbox"
            ? checked
            : value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: type === "checkbox" ? checked : value,
      }));
    }
  };

  const removeImage = (index) => {
    setNewImageUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const addImageUrl = () => {
    const url = imageUrlInput.trim();
    if (!url) return;
    let parsed;
    try {
      parsed = new URL(url);
    } catch {
      parsed = null;
    }
    if (!parsed || !["http:", "https:"].includes(parsed.protocol)) {
      setImageUrlError("Enter a full image URL starting with https://");
      return;
    }
    if (existingImages.length + newImageUrls.length >= MAX_IMAGES) {
      setImageUrlError(`A property can have at most ${MAX_IMAGES} images`);
      return;
    }
    setNewImageUrls((prev) => [...prev, url]);
    setImageUrlInput("");
    setImageUrlError("");
  };

  const removeExistingImage = (imageId) => {
    setExistingImages((prev) => prev.filter((img) => img._id !== imageId));
    setRemovedImageIds((prev) => [...prev, imageId]);
  };

  const validateForm = () => {
    const newErrors = {};

    // Mirrors the API's rules so problems show inline instead of as a 400
    if (formData.name.trim().length < 3)
      newErrors.name = "Property name must be at least 3 characters";
    if (formData.description.trim().length < 10)
      newErrors.description = "Description must be at least 10 characters";
    if (formData.price.amount === "" || Number(formData.price.amount) < 0)
      newErrors.priceAmount = "Price is required";
    if (!(Number(formData.details.area.value) >= 1))
      newErrors.area = "Area is required";
    const year = formData.details.buildYear;
    const maxYear = new Date().getFullYear() + 2;
    if (year !== "" && !(year >= 1800 && year <= maxYear))
      newErrors.buildYear = `Build year must be between 1800 and ${maxYear}`;
    const { latitude, longitude } = formData.location.coordinates;
    if (latitude === "" || !(latitude >= -90 && latitude <= 90))
      newErrors.latitude = "Latitude between -90 and 90 is required";
    if (longitude === "" || !(longitude >= -180 && longitude <= 180))
      newErrors.longitude = "Longitude between -180 and 180 is required";
    if (!formData.location.address.trim())
      newErrors.address = "Address is required";
    if (!formData.location.city.trim()) newErrors.city = "City is required";
    if (!formData.location.country.trim())
      newErrors.country = "Country is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      // Convert features string to array
      const featuresArray = formData.features
        .split(",")
        .map((f) => f.trim())
        .filter((f) => f.length > 0);

      const { isFeatured, ...fields } = formData;
      const propertyData = {
        ...fields,
        // Only admins may set featured; sending it as an agent is rejected
        ...(isAdmin && { isFeatured }),
        features: featuresArray,
        price: {
          ...formData.price,
          amount: parseFloat(formData.price.amount),
        },
        details: {
          ...formData.details,
          bedrooms: parseInt(formData.details.bedrooms, 10) || 0,
          bathrooms: parseFloat(formData.details.bathrooms) || 0,
          buildYear:
            parseInt(formData.details.buildYear, 10) ||
            new Date().getFullYear(),
          area: {
            ...formData.details.area,
            value: parseFloat(formData.details.area.value) || 1,
          },
        },
        location: {
          ...formData.location,
          coordinates: {
            type: "Point",
            coordinates: [
              parseFloat(formData.location.coordinates.longitude),
              parseFloat(formData.location.coordinates.latitude),
            ],
          },
        },
      };

      if (property) {
        await updateProperty(property._id, propertyData);

        // Remove images that were deleted during editing
        for (const imageId of removedImageIds) {
          await removePropertyImage(property._id, imageId);
        }

        if (newImageUrls.length > 0) {
          await addPropertyImages(property._id, newImageUrls);
        }
      } else {
        await createProperty({ ...propertyData, imageUrls: newImageUrls });
      }

      onSuccess();
    } catch (error) {
      console.error("Form submission error:", error);
    }
  };

  return (
    <div className="bg-pure-white rounded-lg shadow-md border border-gray-200 p-6">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary-dark">
            Basic Information
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary-dark mb-1">
                Property Name *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold ${
                  errors.name ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter property name"
              />
              {errors.name && (
                <p className="text-red-500 text-xs mt-1">{errors.name}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-dark mb-1">
                Property Type
              </label>
              <select
                name="propertyType"
                value={formData.propertyType}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold"
              >
                {propertyTypes.map((type) => (
                  <option key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary-dark mb-1">
              Description *
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold ${
                errors.description ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Describe the property..."
            />
            {errors.description && (
              <p className="text-red-500 text-xs mt-1">{errors.description}</p>
            )}
          </div>
        </div>

        {/* Price Information */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary-dark">
            Price Information
          </h3>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary-dark mb-1">
                Price *
              </label>
              <input
                type="number"
                name="price.amount"
                value={formData.price.amount}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold ${
                  errors.priceAmount ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter price in USD"
              />
              {errors.priceAmount && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.priceAmount}
                </p>
              )}
              <p className="text-xs text-medium-gray mt-1">
                Price will be in USD for sale
              </p>
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary-dark">Location</h3>

          <div>
            <label className="block text-sm font-medium text-secondary-dark mb-1">
              Address *
            </label>
            <input
              type="text"
              name="location.address"
              value={formData.location.address}
              onChange={handleInputChange}
              className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold ${
                errors.address ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter full address"
            />
            {errors.address && (
              <p className="text-red-500 text-xs mt-1">{errors.address}</p>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary-dark mb-1">
                City *
              </label>
              <input
                type="text"
                name="location.city"
                value={formData.location.city}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold ${
                  errors.city ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="City"
              />
              {errors.city && (
                <p className="text-red-500 text-xs mt-1">{errors.city}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-dark mb-1">
                Country *
              </label>
              <input
                type="text"
                name="location.country"
                value={formData.location.country}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold ${
                  errors.country ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Country"
              />
              {errors.country && (
                <p className="text-red-500 text-xs mt-1">{errors.country}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="property-latitude"
                className="block text-sm font-medium text-secondary-dark mb-1"
              >
                Latitude *
              </label>
              <input
                type="number"
                step="any"
                id="property-latitude"
                name="location.coordinates.latitude"
                value={formData.location.coordinates.latitude}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold ${
                  errors.latitude ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="25.7617"
              />
              {errors.latitude && (
                <p className="text-red-500 text-xs mt-1">{errors.latitude}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="property-longitude"
                className="block text-sm font-medium text-secondary-dark mb-1"
              >
                Longitude *
              </label>
              <input
                type="number"
                step="any"
                id="property-longitude"
                name="location.coordinates.longitude"
                value={formData.location.coordinates.longitude}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold ${
                  errors.longitude ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="-80.1918"
              />
              {errors.longitude && (
                <p className="text-red-500 text-xs mt-1">{errors.longitude}</p>
              )}
            </div>
          </div>
          <p className="text-light-gray text-xs">
            Tip: right-click the spot in Google Maps and click the numbers to
            copy them (latitude first).
          </p>
        </div>

        {/* Property Details */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary-dark">
            Property Details
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary-dark mb-1">
                Bedrooms
              </label>
              <input
                type="number"
                name="details.bedrooms"
                value={formData.details.bedrooms}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-dark mb-1">
                Bathrooms
              </label>
              <input
                type="number"
                step="0.5"
                name="details.bathrooms"
                value={formData.details.bathrooms}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold"
                placeholder="0"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-dark mb-1">
                Area ({formData.details.area.unit === "sqm" ? "m²" : "sq ft"})
              </label>
              <input
                type="number"
                name="details.area.value"
                value={formData.details.area.value}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold ${
                  errors.area ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="0"
              />
              {errors.area && (
                <p className="text-red-500 text-xs mt-1">{errors.area}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-secondary-dark mb-1">
                Build Year
              </label>
              <input
                type="number"
                name="details.buildYear"
                value={formData.details.buildYear}
                onChange={handleInputChange}
                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold ${
                  errors.buildYear ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="YYYY"
              />
              {errors.buildYear && (
                <p className="text-red-500 text-xs mt-1">{errors.buildYear}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-secondary-dark mb-1">
                Status
              </label>
              <select
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold"
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-secondary-dark mb-1">
              Features (comma-separated)
            </label>
            <input
              type="text"
              name="features"
              value={formData.features}
              onChange={handleInputChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold"
              placeholder="e.g., Pool, Garage, Garden, Fireplace"
            />
          </div>

          {isAdmin && (
            <div className="flex items-center">
              <input
                type="checkbox"
                id="property-isFeatured"
                name="isFeatured"
                checked={formData.isFeatured}
                onChange={handleInputChange}
                className="h-4 w-4 text-main-gold focus:ring-main-gold border-gray-300 rounded"
              />
              <label
                htmlFor="property-isFeatured"
                className="ml-2 text-sm text-secondary-dark"
              >
                Featured Property
              </label>
            </div>
          )}
        </div>

        {/* Images */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-primary-dark">Images</h3>

          {/* Existing images in edit mode */}
          {property && existingImages.length > 0 && (
            <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
              {existingImages.map((image) => (
                <div key={image._id} className="relative">
                  <img
                    src={getImageSrc(image.url)}
                    alt={image.alt || "Property image"}
                    className="w-full h-20 object-cover rounded-lg"
                  />
                  {image.isPrimary && (
                    <span className="absolute bottom-0 left-0 bg-main-gold text-white text-xs px-1 rounded-tr">
                      Primary
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeExistingImage(image._id)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  >
                    <FiX className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div>
            <div className="flex gap-2">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addImageUrl())}
                aria-label="Image URL"
                className="flex-1 min-w-0 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-main-gold focus:border-main-gold"
                placeholder="https://example.com/image.jpg"
              />
              <button
                type="button"
                onClick={addImageUrl}
                className="px-4 py-2 bg-main-gold text-white rounded-md hover:bg-dark-gold transition-colors"
              >
                Add
              </button>
            </div>
            {imageUrlError ? (
              <p className="text-red-500 text-xs mt-1">{imageUrlError}</p>
            ) : (
              <p className="text-light-gray text-xs mt-1">
                Paste a link to a hosted image (up to {MAX_IMAGES}). The first
                one is the cover photo.
              </p>
            )}
          </div>

          {/* Selected new images preview */}
          {newImageUrls.length > 0 && (
            <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
              {newImageUrls.map((url, index) => (
                <div key={url + index} className="relative">
                  <img
                    src={url}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-20 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                  >
                    <FiX className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {Object.keys(errors).length > 0 && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600"
          >
            Please fix the highlighted fields.
          </div>
        )}

        {submitError && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600"
          >
            {submitError}
          </div>
        )}

        {/* Actions */}
        <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2 border border-gray-300 text-medium-gray rounded-lg hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-main-gold text-pure-white rounded-lg hover:bg-dark-gold transition-colors disabled:opacity-50"
          >
            {loading
              ? "Saving..."
              : property
              ? "Update Property"
              : "Create Property"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PropertyForm;
