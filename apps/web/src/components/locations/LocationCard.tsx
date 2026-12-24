import Image from "next/image";
import type { Location } from "./data";

export function LocationCard({ location, onClick }: { location: Location; onClick: () => void }) {
  return (
    <article className="relative isolate flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-2xl bg-primary-dark on-dark">
      <Image
        src={location.image}
        alt=""
        fill
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="-z-10 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-black/25" />
      <div className="bg-gradient-to-t from-black/85 via-black/60 to-transparent p-4 pt-12 text-white lg:p-6 lg:pt-16">
        <h3 className="mb-1 font-display text-xl font-bold lg:text-2xl">
          {/* The button's ::after covers the card, so all of it is clickable */}
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={onClick}
            className="cursor-pointer text-left outline-none after:absolute after:inset-0 after:rounded-2xl hover:underline focus-visible:after:ring-3 focus-visible:after:ring-ring focus-visible:after:ring-inset"
          >
            {location.name}
          </button>
        </h3>
        <p className="mb-3 text-sm text-gray-100 sm:text-base">{location.tagline}</p>
        <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs sm:text-sm">
          <div>
            <span className="text-main-gold">Avg. Price:</span> {location.stats.averagePrice}
          </div>
          <div>
            <span className="text-main-gold">Properties:</span> {location.stats.properties}
          </div>
          <div>
            <span className="text-main-gold">Appreciation:</span> {location.stats.appreciation}
          </div>
          <div>
            <span className="text-main-gold">ROI:</span> {location.stats.roi}
          </div>
        </div>
      </div>
    </article>
  );
}
