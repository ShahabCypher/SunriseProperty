"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FiMapPin, FiSquare } from "react-icons/fi";
import { cn } from "cn";
import { buttonVariants } from "@/components/ui/button";
import { dotScale, dotWindow } from "./hero-dots";

export type HeroSlide = {
  id: string;
  image: string;
  name: string;
  location: string;
  price: string;
  size: string | null;
};

const DOT_STEP = 16;

// Crossfades through featured properties every 5s; holds the first one under reduced motion
export function HeroSlideshow({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setIndex((i) => (i + 1) % slides.length), 5000);
    return () => clearTimeout(id);
  }, [index, slides.length]);

  const { start, visible } = dotWindow(index, slides.length);

  return (
    <>
      {/* Keep all featured images mounted so wrap-around and dot jumps crossfade cleanly */}
      <div className="absolute inset-0" aria-hidden="true">
        {slides.map(
          (slide, i) =>
            slide.image && (
              // eslint-disable-next-line @next/next/no-img-element -- images come from any host
              <img
                key={slide.id}
                src={slide.image}
                alt=""
                decoding="async"
                className={cn(
                  "absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-in-out",
                  i === index ? "opacity-100" : "opacity-0",
                )}
              />
            ),
        )}
      </div>

      {/* Bottom scrim keeps featured property details readable over bright coastal photos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 via-black/35 to-transparent"
      />

      {slides.length > 0 && (
        <div className="relative z-10 container mx-auto flex items-end justify-between gap-8 px-4 pb-8 sm:px-6 sm:pb-12 lg:px-8 lg:pb-14">
          {/* Stacked in one grid cell so height stays steady; out (300ms) + in (400ms after 300ms) matches the 700ms image fade */}
          <div className="grid w-full max-w-xl">
            {slides.map((slide, i) => {
              const active = i === index;
              return (
                <div
                  key={slide.id}
                  aria-hidden={!active}
                  className={cn(
                    "col-start-1 row-start-1 space-y-2.5 self-end transition-[opacity,transform] ease-out sm:space-y-3",
                    active
                      ? "pointer-events-auto translate-y-0 opacity-100 duration-400 motion-safe:delay-300"
                      : "pointer-events-none translate-y-2 opacity-0 duration-300",
                  )}
                >
                  <p className="text-xs font-semibold tracking-[0.2em] text-main-gold uppercase sm:text-sm">
                    Featured Property
                  </p>
                  <h2 className="font-display text-2xl leading-tight font-bold text-pure-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)] sm:text-4xl lg:text-5xl">
                    {slide.name}
                  </h2>
                  {slide.location && (
                    <p className="flex items-center gap-1.5 text-sm text-white/90 sm:text-base">
                      <FiMapPin className="h-4 w-4 shrink-0 text-main-gold" aria-hidden="true" />
                      <span>{slide.location}</span>
                    </p>
                  )}
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-0.5">
                    <span className="text-xl font-bold text-main-gold sm:text-2xl lg:text-3xl">
                      {slide.price}
                    </span>
                    {slide.size && (
                      <span className="flex items-center gap-1.5 text-sm font-medium text-white/90 sm:text-base">
                        <FiSquare
                          className="h-3.5 w-3.5 shrink-0 text-main-gold"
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
                      className={buttonVariants({ size: "lg" })}
                    >
                      View Details
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>

          {slides.length > 1 && (
            <div
              className="hidden shrink-0 items-center overflow-hidden pb-2 md:flex"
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
                      onClick={() => setIndex(i)}
                      tabIndex={scale === 0 ? -1 : 0}
                      aria-hidden={scale === 0 || undefined}
                      aria-label={`Show featured property ${i + 1}: ${slide.name}`}
                      aria-current={i === index ? "true" : undefined}
                      className="flex h-6 w-4 shrink-0 cursor-pointer items-center justify-center focus-visible:ring-2 focus-visible:ring-main-gold focus-visible:outline-none"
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
          )}
        </div>
      )}
    </>
  );
}
