"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { FiChevronLeft, FiChevronRight, FiHome } from "react-icons/fi";
import type { Property } from "@sunrise/shared";
import { cn } from "cn";
import { getImageSrc } from "@/lib/image";

const SWIPE_PX = 40;
const arrow =
  "absolute top-1/2 -translate-y-1/2 rounded-full bg-overlay-white p-2 shadow-md backdrop-blur-sm transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-main-gold focus-visible:outline-none sm:p-3";

export function PropertyGallery({ name, images }: { name: string; images: Property["images"] }) {
  const [index, setIndex] = useState(0);
  const swipeStart = useRef<number | null>(null);
  const count = images?.length ?? 0;

  if (count === 0) {
    return (
      <div className="flex aspect-[16/10] items-center justify-center rounded-2xl bg-light-section-background">
        <FiHome className="h-12 w-12 text-medium-gray" aria-hidden="true" />
      </div>
    );
  }

  const step = (delta: number) => setIndex((i) => (i + delta + count) % count);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  };
  const onPointerDown = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") swipeStart.current = e.clientX;
  };
  const onPointerUp = (e: PointerEvent) => {
    if (swipeStart.current === null) return;
    const dx = e.clientX - swipeStart.current;
    swipeStart.current = null;
    if (Math.abs(dx) > SWIPE_PX) step(dx < 0 ? 1 : -1);
  };

  return (
    <section aria-roledescription="carousel" aria-label={`Photos of ${name}`}>
      <div
        className="group relative touch-pan-y overflow-hidden rounded-2xl bg-light-section-background focus-visible:ring-2 focus-visible:ring-main-gold focus-visible:outline-none"
        tabIndex={count > 1 ? 0 : undefined}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => (swipeStart.current = null)}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- images come from any host */}
        <img
          src={getImageSrc(images[index].url)}
          alt={images[index].alt || `${name} – photo ${index + 1} of ${count}`}
          fetchPriority={index === 0 ? "high" : "auto"}
          draggable={false}
          className="aspect-[16/10] w-full object-cover select-none"
        />

        {count > 1 && (
          // shown on load and while hovered/focused; fades out 2s after the pointer leaves
          <div className="opacity-0 transition-opacity delay-2000 duration-300 group-focus-within:opacity-100 group-focus-within:delay-0 group-hover:opacity-100 group-hover:delay-0 starting:opacity-100">
            <button
              type="button"
              onClick={() => step(-1)}
              aria-label="Previous photo"
              className={cn(arrow, "left-3")}
            >
              <FiChevronLeft className="h-5 w-5 text-primary-dark" />
            </button>
            <button
              type="button"
              onClick={() => step(1)}
              aria-label="Next photo"
              className={cn(arrow, "right-3")}
            >
              <FiChevronRight className="h-5 w-5 text-primary-dark" />
            </button>
            <p
              aria-live="polite"
              className="absolute right-3 bottom-3 rounded-full bg-primary-dark/80 px-3 py-1 text-sm text-pure-white"
            >
              {index + 1} / {count}
            </p>
          </div>
        )}
      </div>

      {count > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((image, i) => (
            <li key={image._id} className="flex-shrink-0">
              <button
                type="button"
                onClick={() => setIndex(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index}
                className={cn(
                  "block h-16 w-24 overflow-hidden rounded-lg border-2 transition-opacity focus-visible:ring-2 focus-visible:ring-main-gold focus-visible:outline-none sm:h-20 sm:w-28",
                  i === index
                    ? "border-main-gold"
                    : "border-transparent opacity-70 hover:opacity-100",
                )}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- images come from any host */}
                <img
                  src={getImageSrc(image.url)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
