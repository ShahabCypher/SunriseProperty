"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

// Leaflet is heavy and needs window: load it only in the browser
export const LocationPicker = dynamic(() => import("./LocationPicker"), {
  ssr: false,
  loading: () => <Skeleton className="h-64 rounded-2xl sm:h-80" />,
});
