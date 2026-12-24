"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FiMapPin, FiPause, FiPlay, FiSquare } from "react-icons/fi";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { PropertyPhoto } from "@/components/PropertyPhoto";
import { dotScale, dotWindow } from "./hero-dots";

export type HeroSlide = {
  id: string;
  image?: string;
  name: string;
  location: string;
  price: string;
  size: string | null;
};

const DOT_STEP = 24;
// How far a finger has to travel sideways to count as a swipe
const SWIPE_PX = 40;

// Crossfades each featured slide (image + details as one layer) every 5s; holds first under reduced motion
export function HeroSlideshow({ slides }: { slides: HeroSlide[] }) {
  const count = slides.length;
  const [index, setIndex] = useState(0);
  // Photos load only for slides already shown and the one coming up next
  const [loaded, setLoaded] = useState(() => new Set([0, 1]));
  const [paused, setPaused] = useState(false);
  // Hovering or tabbing into the slideshow holds it, so nothing moves while it is being read
  const [held, setHeld] = useState(false);
  const touchX = useRef(0);

  const show = (next: number) => {
    const i = (next + count) % count;
    setIndex(i);
    setLoaded((prev) => new Set(prev).add(i).add((i + 1) % count));
  };

  useEffect(() => {
    if (count < 2 || paused || held) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => show(index + 1), 5000);
    return () => clearTimeout(id);
  });

  const { start, visible } = dotWindow(index, slides.length);

  return (
    <div
      className="absolute inset-0"
      onPointerEnter={(e) => setHeld(e.pointerType === "mouse")}
      onPointerLeave={() => setHeld(false)}
      onFocus={(e) => setHeld(e.target.matches(":focus-visible"))}
      onBlur={() => setHeld(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0].clientX;
      }}
      onTouchEnd={(e) => {
        const moved = e.changedTouches[0].clientX - touchX.current;
        if (count > 1 && Math.abs(moved) > SWIPE_PX) show(index + (moved < 0 ? 1 : -1));
      }}
    >
      {slides.map((slide, i) => {
        const active = i === index;
        return (
          <article
            key={slide.id}
            aria-hidden={!active}
            className={cn(
              "absolute inset-0 flex flex-col justify-end pt-16 transition-[opacity,visibility] duration-500 ease-in-out sm:pt-20",
              active ? "visible z-10 opacity-100" : "invisible z-0 opacity-0",
            )}
          >
            {loaded.has(i) && (
              <PropertyPhoto
                url={slide.image}
                fetchPriority={i === 0 ? "high" : "low"}
                className="absolute inset-0 h-full w-full bg-footer-dark object-cover"
              />
            )}

            {/* Bottom scrim keeps featured property details readable over bright coastal photos */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/50 to-transparent"
            />

            <div className="relative z-10 container mx-auto px-4 pb-8 sm:px-6 sm:pb-12 lg:px-8 lg:pb-14">
              <div className="max-w-xl space-y-2.5 text-shadow-[0_1px_2px_rgb(0_0_0/0.95),0_2px_4px_rgb(0_0_0/0.8)] sm:space-y-3 md:pr-28">
                <p className="text-xs font-semibold tracking-[0.2em] text-main-gold uppercase sm:text-sm">
                  Featured Property
                </p>
                <h2 className="font-display text-xl leading-tight font-bold text-pure-white text-shadow-[0_2px_3px_rgb(0_0_0/0.95),0_4px_10px_rgb(0_0_0/0.7)] sm:text-3xl lg:text-4xl">
                  {slide.name}
                </h2>
                {slide.location && (
                  <p className="flex items-center gap-1.5 text-sm text-white/95 sm:text-base">
                    <FiMapPin
                      className="h-4 w-4 shrink-0 text-main-gold drop-shadow-[0_1px_2px_rgb(0_0_0/0.95)]"
                      aria-hidden="true"
                    />
                    <span>{slide.location}</span>
                  </p>
                )}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-0.5">
                  <span className="text-xl font-bold text-main-gold sm:text-2xl lg:text-3xl">
                    {slide.price}
                  </span>
                  {slide.size && (
                    <span className="flex items-center gap-1.5 text-sm font-medium text-white/95 sm:text-base">
                      <FiSquare
                        className="h-3.5 w-3.5 shrink-0 text-main-gold drop-shadow-[0_1px_2px_rgb(0_0_0/0.95)]"
                        aria-hidden="true"
                      />
                      {slide.size}
                    </span>
                  )}
                </div>
                <div className="pt-2">
                  <Link
                    href={`/properties/${slide.id}`}
                    tabIndex={active ? undefined : -1}
                    className={buttonVariants({
                      size: "lg",
                      className: "shadow-[0_2px_6px_rgb(0_0_0/0.55)] text-shadow-none",
                    })}
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          </article>
        );
      })}

      {count > 1 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20">
          <div className="container mx-auto flex items-center justify-end gap-1 px-4 pb-8 sm:px-6 sm:pb-12 lg:px-8 lg:pb-14">
            <button
              type="button"
              onClick={() => setPaused(!paused)}
              aria-label={paused ? "Play slideshow" : "Pause slideshow"}
              className="pointer-events-auto flex h-11 w-11 items-center justify-center rounded-full text-pure-white drop-shadow-[0_1px_2px_rgb(0_0_0/0.95)] hover:text-main-gold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none motion-reduce:hidden"
            >
              {paused ? <FiPlay className="h-4 w-4" /> : <FiPause className="h-4 w-4" />}
            </button>
            <div
              role="group"
              className="pointer-events-auto flex shrink-0 items-center overflow-hidden"
              style={{ width: visible * DOT_STEP }}
              aria-label="Featured property slides"
            >
              <div
                className="flex items-center transition-transform duration-300 ease-out"
                style={{ transform: `translateX(-${start * DOT_STEP}px)` }}
              >
                {slides.map((slide, i) => {
                  const scale = dotScale(i, index, slides.length);
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => show(i)}
                      tabIndex={scale === 0 ? -1 : 0}
                      aria-hidden={scale === 0 || undefined}
                      aria-label={`Show featured property ${i + 1}: ${slide.name}`}
                      aria-current={i === index ? "true" : undefined}
                      className="flex h-11 w-6 shrink-0 cursor-pointer items-center justify-center focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                    >
                      <span
                        className={cn(
                          "h-2.5 w-2.5 rounded-full transition-all duration-300 ease-out",
                          i === index ? "bg-main-gold" : "bg-white/60 hover:bg-white/90",
                        )}
                        style={{ transform: `scale(${scale})` }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
