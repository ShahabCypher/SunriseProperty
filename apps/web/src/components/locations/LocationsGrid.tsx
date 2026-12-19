"use client";

import { useState } from "react";
import { LOCATIONS, type Location } from "./data";
import { LocationCard } from "./LocationCard";
import { LocationDialog } from "./LocationDialog";

export function LocationsGrid() {
  const [selected, setSelected] = useState<Location | null>(null);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {LOCATIONS.map((location) => (
          <LocationCard key={location.id} location={location} onClick={() => setSelected(location)} />
        ))}
      </div>
      <LocationDialog location={selected} onClose={() => setSelected(null)} />
    </>
  );
}
