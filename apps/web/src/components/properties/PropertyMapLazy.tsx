"use client";

import dynamic from "next/dynamic";

// Leaflet is heavy and needs window: load it only in the browser, when a map is shown
export const PropertyMap = dynamic(() => import("./PropertyMap"), {
  ssr: false,
  loading: () => <div className="h-56 sm:h-72 md:h-80 bg-light-section-background rounded-lg animate-pulse" />,
});
