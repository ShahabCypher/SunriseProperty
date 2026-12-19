import { useEffect, useRef, useState } from "react";
import { FiMapPin, FiMaximize2, FiX } from "react-icons/fi";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useModal } from "hooks/useModal";

// Fix for default markers in Leaflet with Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl:
    "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const isValidLatLng = (coords) => {
  if (!Array.isArray(coords) || coords.length !== 2) return false;
  const [longitude, latitude] = coords;
  return (
    typeof latitude === "number" &&
    typeof longitude === "number" &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
};

// Build popup with DOM textContent so property strings cannot inject HTML
const createPopupNode = (property, large = false) => {
  const wrap = document.createElement("div");
  wrap.className = large ? "p-4 min-w-64" : "p-3 min-w-48";

  const title = document.createElement("h3");
  title.className = large
    ? "font-semibold text-primary-dark mb-2 text-base"
    : "font-semibold text-primary-dark mb-1";
  title.textContent = property.name || "";

  const address = document.createElement("p");
  address.className = "text-sm text-medium-gray mb-2";
  address.textContent = property.location?.address || "";

  const cityCountry = document.createElement("p");
  cityCountry.className = "text-xs text-light-gray";
  cityCountry.textContent = [property.location?.city, property.location?.country]
    .filter(Boolean)
    .join(", ");

  wrap.append(title, address, cityCountry);
  return wrap;
};

const createPropertyMap = (container, property, { zoom, scrollWheelZoom, large = false }) => {
  const [longitude, latitude] = property.location.coordinates.coordinates;

  const map = L.map(container, {
    center: [latitude, longitude],
    zoom,
    zoomControl: true,
    scrollWheelZoom,
    doubleClickZoom: true,
    touchZoom: true,
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(map);

  const icon = L.divIcon({
    className: "custom-property-marker",
    html: large
      ? `
        <div class="relative">
          <div class="w-10 h-10 bg-main-gold rounded-full border-4 border-pure-white shadow-lg flex items-center justify-center">
            <div class="w-4 h-4 bg-pure-white rounded-full"></div>
          </div>
          <div class="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-5 border-r-5 border-t-5 border-transparent border-t-main-gold"></div>
        </div>
      `
      : `
        <div class="relative">
          <div class="w-8 h-8 bg-main-gold rounded-full border-4 border-pure-white shadow-lg flex items-center justify-center">
            <div class="w-3 h-3 bg-pure-white rounded-full"></div>
          </div>
          <div class="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-main-gold"></div>
        </div>
      `,
    iconSize: large ? [40, 48] : [32, 40],
    iconAnchor: large ? [20, 48] : [16, 40],
    popupAnchor: large ? [0, -48] : [0, -40],
  });

  L.marker([latitude, longitude], { icon })
    .addTo(map)
    .bindPopup(createPopupNode(property, large));

  return map;
};

// Mounted only while the fullscreen map is open so Escape closes it first
const CloseOnEscape = ({ onClose }) => {
  useModal(onClose);
  return null;
};

const PropertyMap = ({ property, className = "" }) => {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const fullscreenMapRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const hasValidCoordinates = isValidLatLng(
    property?.location?.coordinates?.coordinates
  );

  useEffect(() => {
    if (!mapRef.current || !hasValidCoordinates) return;

    const map = createPropertyMap(mapRef.current, property, {
      zoom: 15,
      scrollWheelZoom: false,
    });
    mapInstanceRef.current = map;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
    };
  }, [property, hasValidCoordinates]);

  // Handle fullscreen map
  useEffect(() => {
    if (!isFullscreen || !hasValidCoordinates) return;

    const fullscreenElement = document.getElementById("fullscreen-map");
    if (!fullscreenElement) return;

    const fullscreenMap = createPropertyMap(fullscreenElement, property, {
      zoom: 16,
      scrollWheelZoom: true,
      large: true,
    });
    fullscreenMapRef.current = fullscreenMap;

    return () => {
      fullscreenMap.remove();
      fullscreenMapRef.current = null;
    };
  }, [isFullscreen, property, hasValidCoordinates]);

  // Handle map resize when modal opens
  useEffect(() => {
    const handleResize = () => {
      if (mapInstanceRef.current) {
        setTimeout(() => mapInstanceRef.current?.invalidateSize(), 250);
      }
      if (fullscreenMapRef.current) {
        setTimeout(() => fullscreenMapRef.current?.invalidateSize(), 250);
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  if (!hasValidCoordinates) {
    return (
      <div
        className={`bg-light-section-background rounded-lg flex flex-col items-center justify-center p-6 ${className}`}
      >
        <FiMapPin className="w-8 h-8 text-medium-gray mb-2" />
        <p className="text-medium-gray text-sm text-center">
          Location not available for this property
        </p>
      </div>
    );
  }

  return (
    <>
      <div
        className={`relative rounded-lg overflow-hidden border border-gray-200 ${className}`}
      >
        <div
          ref={mapRef}
          className="w-full h-full min-h-64"
          style={{ minHeight: "256px" }}
        />

        {/* Map overlay with property details */}
        <div className="absolute top-3 left-15 bg-overlay-white backdrop-blur-sm rounded-lg px-3 py-2 shadow-sm z-[1000]">
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-main-gold rounded-full"></div>
            <span className="text-xs font-medium text-primary-dark">
              Property Location
            </span>
          </div>
        </div>

        {/* Fullscreen toggle button */}
        <button
          type="button"
          onClick={() => setIsFullscreen(true)}
          aria-label="View map fullscreen"
          className="absolute top-3 right-3 bg-overlay-white backdrop-blur-sm rounded-lg p-2 shadow-sm hover:bg-white hover:shadow-md transition-all duration-200 z-[1000]"
          title="View fullscreen"
        >
          <FiMaximize2 className="w-4 h-4 text-primary-dark" />
        </button>
      </div>

      {/* Fullscreen modal */}
      {isFullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Map: ${property.name}`}
          className="fixed inset-0 bg-black/50 backdrop-blur-xs z-[1000] flex items-center justify-center p-0"
        >
          <CloseOnEscape onClose={() => setIsFullscreen(false)} />
          <div className="bg-white w-full h-full relative">
            <div className="w-full h-full" id="fullscreen-map" />

            {/* Fullscreen map overlay */}
            <div className="absolute w-3/5 sm:w-auto top-4 left-15 bg-overlay-white backdrop-blur-sm rounded-lg px-4 py-3 shadow-lg z-[1000]">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-main-gold rounded-full"></div>
                <div>
                  <h4 className="text-sm font-semibold text-primary-dark">
                    {property.name}
                  </h4>
                  <p className="text-xs text-medium-gray">
                    {property.location.address}
                  </p>
                </div>
              </div>
            </div>

            {/* Close button */}
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              autoFocus
              aria-label="Close fullscreen map"
              className="absolute top-4 right-4 bg-overlay-white backdrop-blur-sm rounded-lg p-3 shadow-lg hover:bg-white transition-colors z-[1000]"
              title="Close fullscreen"
            >
              <FiX className="w-5 h-5 text-primary-dark" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default PropertyMap;
