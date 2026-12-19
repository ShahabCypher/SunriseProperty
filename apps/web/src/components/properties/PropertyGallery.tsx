"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { FiChevronLeft, FiChevronRight, FiHome } from "react-icons/fi";
import type { Property } from "@sunrise/shared";
import { cn } from "cn";
import { getImageSrc } from "@/lib/image";

const arrow =
  "absolute top-1/2 -translate-y-1/2 rounded-full bg-overlay-white p-2 shadow-md backdrop-blur-sm transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-main-gold focus-visible:outline-none sm:p-3";

// shown on load and while hovered/focused; fades out 2s after the pointer leaves
const fade =
  "opacity-0 transition-opacity delay-2000 duration-300 group-focus-within:opacity-100 group-focus-within:delay-0 group-hover:opacity-100 group-hover:delay-0 starting:opacity-100";

export function PropertyGallery({ name, images }: { name: string; images: Property["images"] }) {
  const [index, setIndex] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const count = images?.length ?? 0;

  if (count === 0) {
    return (
      <div className="flex aspect-[16/10] items-center justify-center rounded-2xl bg-light-section-background">
        <FiHome className="h-12 w-12 text-medium-gray" aria-hidden="true" />
      </div>
    );
  }

  // index follows the scroll position, so arrows, thumbnails and swipes all just scroll the track
  const goTo = (i: number) => {
    const el = track.current;
    el?.scrollTo({ left: ((i + count) % count) * el.clientWidth, behavior: "smooth" });
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    goTo(index + (e.key === "ArrowRight" ? 1 : -1));
  };

  return (
    <section aria-roledescription="carousel" aria-label={`Photos of ${name}`}>
      <div
        className="group relative overflow-hidden rounded-2xl bg-light-section-background focus-visible:ring-2 focus-visible:ring-main-gold focus-visible:outline-none"
        tabIndex={count > 1 ? 0 : undefined}
        onKeyDown={onKeyDown}
      >
        <div
          ref={track}
          tabIndex={-1}
          onScroll={(e) =>
            setIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))
          }
          className="flex snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto outline-none [&::-webkit-scrollbar]:hidden"
        >
          {images.map((image, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- images come from any host
            <img
              key={image._id}
              src={getImageSrc(image.url)}
              alt={image.alt || `${name} – photo ${i + 1} of ${count}`}
              fetchPriority={i === 0 ? "high" : "auto"}
              loading={i === 0 ? "eager" : "lazy"}
              draggable={false}
              className="aspect-[16/10] w-full flex-none snap-center snap-always object-cover select-none"
            />
          ))}
        </div>

        {count > 1 && (
          <div className={cn(fade, "pointer-coarse:hidden")}>
            <button
              type="button"
              onClick={() => goTo(index - 1)}
              aria-label="Previous photo"
              className={cn(arrow, "left-3")}
            >
              <FiChevronLeft className="h-5 w-5 text-primary-dark" />
            </button>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
              aria-label="Next photo"
              className={cn(arrow, "right-3")}
            >
              <FiChevronRight className="h-5 w-5 text-primary-dark" />
            </button>
          </div>
        )}
        {count > 1 && (
          <p
            aria-live="polite"
            className={cn(
              fade,
              "absolute right-3 bottom-3 rounded-full bg-primary-dark/80 px-3 py-1 text-sm text-pure-white pointer-coarse:sr-only",
            )}
          >
            {index + 1} / {count}
          </p>
        )}
        {count > 1 && (
          // touch screens swipe instead of using arrows, so dots stand in for the counter
          // shortcut: one dot per photo, switch to a sliding window of dots if listings get ~15+ photos
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-3 hidden justify-center gap-1.5 pointer-coarse:flex"
          >
            {images.map((image, i) => (
              <span
                key={image._id}
                className={cn(
                  "h-1.5 w-1.5 rounded-full shadow transition-colors",
                  i === index ? "bg-pure-white" : "bg-pure-white/50",
                )}
              />
            ))}
          </div>
        )}
      </div>

      {count > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {images.map((image, i) => (
            <li key={image._id} className="flex-shrink-0">
              <button
                type="button"
                onClick={() => goTo(i)}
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
