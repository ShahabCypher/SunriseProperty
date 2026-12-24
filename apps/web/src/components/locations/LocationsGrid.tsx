"use client";

import { useState } from "react";
import { LOCATIONS, type Location } from "./data";
import { LocationCard } from "./LocationCard";
import { LocationDialog } from "./LocationDialog";

export function LocationsGrid() {
  const [selected, setSelected] = useState<Location | null>(null);

  return (
    <>
      {/* On two-column screens the third card sits centered under the first two */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-8 sm:max-lg:*:last:col-span-2 sm:max-lg:*:last:w-[calc(50%-1rem)] sm:max-lg:*:last:justify-self-center lg:grid-cols-3">
        {LOCATIONS.map((location) => (
          <LocationCard
            key={location.id}
            location={location}
            onClick={() => setSelected(location)}
          />
        ))}
      </div>
      <LocationDialog location={selected} onClose={() => setSelected(null)} />
    </>
  );
}
