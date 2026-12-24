"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { addTiles, markerIcon } from "@/components/properties/PropertyMap";

type Props = {
  position: [latitude: number, longitude: number] | null;
  onPick: (latitude: number, longitude: number) => void;
};

// A map to place or drag the property's pin on. Load it through LocationPickerLazy (Leaflet needs window)
export default function LocationPicker({ position, onPick }: Props) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const map = useRef<L.Map>(null);
  const marker = useRef<L.Marker>(null);
  // The map only moves for coordinates that didn't come from the map itself
  const placedHere = useRef(false);
  const [latitude, longitude] = position ?? [null, null];

  const pick = useEffectEvent((spot: L.LatLng) => {
    const { lat, lng } = spot.wrap();
    placedHere.current = true;
    onPick(lat, lng);
  });

  useEffect(() => {
    if (!container) return;
    const leaflet = L.map(container, {
      center: [25, 0],
      zoom: 2,
      // The page keeps scrolling over the map: no wheel zoom, and one finger scrolls on touch screens
      scrollWheelZoom: false,
      dragging: !matchMedia("(pointer: coarse)").matches,
    });
    addTiles(leaflet);
    const pin = L.marker([0, 0], { icon: markerIcon(), draggable: true, keyboard: false });
    pin.on("dragend", () => pick(pin.getLatLng()));
    leaflet.on("click", (event) => pick(event.latlng));
    map.current = leaflet;
    marker.current = pin;
    return () => {
      leaflet.remove();
    };
  }, [container]);

  useEffect(() => {
    if (!container || !map.current || !marker.current) return;
    if (latitude === null || longitude === null) {
      marker.current.remove();
      return;
    }
    marker.current.setLatLng([latitude, longitude]).addTo(map.current);
    if (!placedHere.current) map.current.setView([latitude, longitude], 15, { animate: false });
    placedHere.current = false;
  }, [container, latitude, longitude]);

  return (
    <div
      ref={setContainer}
      role="group"
      aria-label="Map for placing the property's pin"
      className="isolate h-64 cursor-crosshair rounded-2xl border border-gray-200 sm:h-80"
    />
  );
}
