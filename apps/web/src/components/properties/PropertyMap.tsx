"use client";

import { useEffect, useState } from "react";
import { FiMapPin, FiMaximize2, FiX } from "react-icons/fi";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Property } from "@sunrise/shared";
import { cn } from "cn";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";

type MapProperty = Pick<Property, "name" | "location">;

const isValidLatLng = (coords: unknown): coords is [number, number] => {
  if (!Array.isArray(coords) || coords.length !== 2) return false;
  const [longitude, latitude] = coords;
  return (
    Number.isFinite(latitude) &&
    Number.isFinite(longitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    longitude >= -180 &&
    longitude <= 180
  );
};

// Build popup with DOM textContent so property strings cannot inject HTML
const createPopupNode = (property: MapProperty, large: boolean) => {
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
  cityCountry.className = "text-xs text-medium-gray";
  cityCountry.textContent = [property.location?.city, property.location?.country]
    .filter(Boolean)
    .join(", ");

  wrap.append(title, address, cityCountry);
  return wrap;
};

const markerHtml = (large: boolean) => {
  const [outer, inner, tip] = large
    ? ["w-10 h-10", "w-4 h-4", "border-l-5 border-r-5 border-t-5"]
    : ["w-8 h-8", "w-3 h-3", "border-l-4 border-r-4 border-t-4"];
  return `
    <div class="relative">
      <div class="${outer} bg-main-gold rounded-full border-4 border-pure-white shadow-lg flex items-center justify-center">
        <div class="${inner} bg-pure-white rounded-full"></div>
      </div>
      <div class="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-0 h-0 ${tip} border-transparent border-t-main-gold"></div>
    </div>`;
};

export const markerIcon = (large = false) =>
  L.divIcon({
    className: "custom-property-marker",
    html: markerHtml(large),
    iconSize: large ? [40, 48] : [32, 40],
    iconAnchor: large ? [20, 48] : [16, 40],
    popupAnchor: large ? [0, -48] : [0, -40],
  });

export const addTiles = (map: L.Map) =>
  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    maxZoom: 19,
  }).addTo(map);

const createPropertyMap = (
  container: HTMLElement,
  property: MapProperty,
  [longitude, latitude]: [number, number],
  { zoom, large = false }: { zoom: number; large?: boolean },
) => {
  const map = L.map(container, {
    center: [latitude, longitude],
    zoom,
    zoomControl: true,
    // Inside the page the map must not swallow scrolling: no wheel zoom, and on touch screens
    // one finger scrolls the page. The full-screen map does both
    scrollWheelZoom: large,
    dragging: large || !matchMedia("(pointer: coarse)").matches,
    doubleClickZoom: true,
    touchZoom: true,
  });

  addTiles(map);
  L.marker([latitude, longitude], { icon: markerIcon(large) })
    .addTo(map)
    .bindPopup(createPopupNode(property, large));

  // Containers inside dialogs are measured mid-animation; re-measure once they settle
  const resize = () => setTimeout(() => map.invalidateSize(), 250);
  resize();
  window.addEventListener("resize", resize);
  return () => {
    window.removeEventListener("resize", resize);
    map.remove();
  };
};

// Leaflet touches window on import: load this through PropertyMapLazy, never directly from a server render
export default function PropertyMap({
  property,
  className = "",
}: {
  property: MapProperty;
  className?: string;
}) {
  const [mapEl, setMapEl] = useState<HTMLDivElement | null>(null);
  const [fullscreenEl, setFullscreenEl] = useState<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const coords = property?.location?.coordinates?.coordinates;
  const valid = isValidLatLng(coords);
  const [lng, lat] = valid ? coords : [0, 0];

  useEffect(() => {
    if (!mapEl || !valid) return;
    return createPropertyMap(mapEl, property, [lng, lat], { zoom: 15 });
  }, [mapEl, property, valid, lng, lat]);

  useEffect(() => {
    if (!fullscreenEl || !valid) return;
    return createPropertyMap(fullscreenEl, property, [lng, lat], {
      zoom: 16,
      large: true,
    });
  }, [fullscreenEl, property, valid, lng, lat]);

  if (!valid) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center rounded-lg bg-light-section-background p-6",
          className,
        )}
      >
        <FiMapPin className="mb-2 h-8 w-8 text-medium-gray" />
        <p className="text-center text-sm text-medium-gray">
          Location not available for this property
        </p>
      </div>
    );
  }

  return (
    <>
      <div
        className={cn(
          "relative isolate overflow-hidden rounded-2xl border border-gray-200",
          className,
        )}
      >
        <div ref={setMapEl} className="h-full min-h-64 w-full" />

        <div className="absolute top-3 left-15 z-[1000] rounded-lg bg-overlay-white px-3 py-2 shadow-sm backdrop-blur-sm">
          <div className="flex items-center space-x-2">
            <div className="h-2 w-2 rounded-full bg-main-gold" />
            <span className="text-xs font-medium text-primary-dark">Property Location</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsFullscreen(true)}
          aria-label="View map fullscreen"
          title="View fullscreen"
          className="absolute top-3 right-3 z-[1000] rounded-lg bg-overlay-white p-3 shadow-card transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
        >
          <FiMaximize2 className="h-4 w-4 text-primary-dark" />
        </button>
      </div>

      <Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
        <DialogContent
          showCloseButton={false}
          aria-describedby={undefined}
          className="h-dvh w-screen max-w-none gap-0 rounded-none border-0 p-0 sm:max-w-none"
        >
          <DialogTitle className="sr-only">Map: {property.name}</DialogTitle>
          <div ref={setFullscreenEl} className="h-full w-full" />

          <div className="absolute top-4 left-15 z-[1000] w-3/5 rounded-lg bg-overlay-white px-4 py-3 shadow-lg backdrop-blur-sm sm:w-auto">
            <div className="flex items-center space-x-3">
              <div className="h-3 w-3 rounded-full bg-main-gold" />
              <div>
                <p className="text-sm font-semibold text-primary-dark">{property.name}</p>
                <p className="text-xs text-medium-gray">{property.location.address}</p>
              </div>
            </div>
          </div>

          <DialogClose
            aria-label="Close fullscreen map"
            title="Close fullscreen"
            className="absolute top-4 right-4 z-[1000] rounded-lg bg-overlay-white p-3 shadow-lg backdrop-blur-sm transition-colors hover:bg-white"
          >
            <FiX className="h-5 w-5 text-primary-dark" />
          </DialogClose>
        </DialogContent>
      </Dialog>
    </>
  );
}
