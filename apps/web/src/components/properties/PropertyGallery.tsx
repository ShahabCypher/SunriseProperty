"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from "react";
import { FiChevronLeft, FiChevronRight, FiMaximize2, FiX } from "react-icons/fi";
import type { Property } from "@sunrise/shared";
import { cn } from "cn";
import { PropertyPhoto } from "@/components/PropertyPhoto";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/ui/dialog";

const control =
  "rounded-full bg-overlay-white p-3 text-primary-dark shadow-card transition-colors hover:bg-white focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

const scrollToPhoto = (track: HTMLElement | null, index: number, instant = false) => {
  const still = instant || matchMedia("(prefers-reduced-motion: reduce)").matches;
  track?.scrollTo({ left: index * track.clientWidth, behavior: still ? "instant" : "smooth" });
};

type SliderProps = {
  name: string;
  images: Property["images"];
  track: RefObject<HTMLDivElement | null>;
  index: number;
  onIndex: (index: number) => void;
  // Set on the page; left out in the full-screen view itself
  onExpand?: () => void;
};

// One photo at a time. The index follows the scroll position, so arrows, thumbnails and swipes all just scroll
function Slider({ name, images, track, index, onIndex, onExpand }: SliderProps) {
  // The full-screen view opens on the photo the page was showing
  const [first] = useState(index);
  const count = images.length;

  useEffect(() => scrollToPhoto(track.current, first, true), [track, first]);

  const goTo = (next: number) => scrollToPhoto(track.current, (next + count) % count);
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    goTo(index + (e.key === "ArrowRight" ? 1 : -1));
  };

  return (
    <div
      className={cn(
        "relative overflow-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
        onExpand ? "rounded-2xl bg-light-section-background" : "h-full bg-black",
      )}
      tabIndex={count > 1 ? 0 : undefined}
      onKeyDown={onKeyDown}
    >
      <div
        ref={track}
        tabIndex={-1}
        onScroll={(e) =>
          onIndex(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))
        }
        className="flex h-full snap-x snap-mandatory [scrollbar-width:none] overflow-x-auto outline-none [&::-webkit-scrollbar]:hidden"
      >
        {images.map((image, i) => (
          <PropertyPhoto
            key={image._id}
            url={image.url}
            alt={image.alt || `${name} – photo ${i + 1} of ${count}`}
            fetchPriority={i === 0 && onExpand ? "high" : "auto"}
            loading={i === 0 ? "eager" : "lazy"}
            draggable={false}
            onClick={onExpand}
            className={cn(
              "w-full flex-none snap-center snap-always select-none",
              onExpand
                ? "aspect-[16/10] cursor-zoom-in object-cover"
                : "h-full bg-transparent object-contain",
            )}
          />
        ))}
      </div>

      {count > 1 && (
        // Touch screens swipe instead
        <div className="pointer-coarse:hidden">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            aria-label="Previous photo"
            className={cn(control, "absolute top-1/2 left-3 -translate-y-1/2")}
          >
            <FiChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => goTo(index + 1)}
            aria-label="Next photo"
            className={cn(control, "absolute top-1/2 right-3 -translate-y-1/2")}
          >
            <FiChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
      {count > 1 && (
        <p
          aria-live="polite"
          className="absolute bottom-3 left-3 rounded-full bg-primary-dark/80 px-3 py-1 text-sm text-pure-white tabular-nums"
        >
          {index + 1} / {count}
        </p>
      )}
      {onExpand && (
        <button
          type="button"
          onClick={onExpand}
          aria-label="View photos full screen"
          title="View full screen"
          className={cn(control, "absolute right-3 bottom-3")}
        >
          <FiMaximize2 className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}

export function PropertyGallery({ name, images }: { name: string; images: Property["images"] }) {
  const [index, setIndex] = useState(0);
  const [fullscreen, setFullscreen] = useState(false);
  const pageTrack = useRef<HTMLDivElement>(null);
  const fullTrack = useRef<HTMLDivElement>(null);
  const count = images?.length ?? 0;

  if (count === 0) return <PropertyPhoto className="aspect-[16/10] rounded-2xl" />;

  return (
    <section aria-roledescription="carousel" aria-label={`Photos of ${name}`}>
      <Slider
        name={name}
        images={images}
        track={pageTrack}
        index={index}
        onIndex={setIndex}
        onExpand={() => setFullscreen(true)}
      />

      {count > 1 && (
        <ul className="mt-3 flex gap-2 overflow-x-auto p-0.5 pb-1">
          {images.map((image, i) => (
            <li key={image._id} className="flex-shrink-0">
              <button
                type="button"
                onClick={() => scrollToPhoto(pageTrack.current, i)}
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index}
                className={cn(
                  "block h-16 w-24 overflow-hidden rounded-lg border-2 transition-opacity focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:h-20 sm:w-28",
                  i === index
                    ? "border-main-gold"
                    : "border-transparent opacity-70 hover:opacity-100",
                )}
              >
                <PropertyPhoto
                  url={image.url}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      <Dialog
        open={fullscreen}
        onOpenChange={(open) => {
          setFullscreen(open);
          // Leave the page on the photo last seen full screen
          if (!open) scrollToPhoto(pageTrack.current, index, true);
        }}
      >
        <DialogContent
          showCloseButton={false}
          aria-describedby={undefined}
          className="block h-dvh w-screen max-w-none gap-0 rounded-none border-0 bg-black p-0 on-dark sm:max-w-none"
        >
          <DialogTitle className="sr-only">Photos of {name}</DialogTitle>
          <Slider name={name} images={images} track={fullTrack} index={index} onIndex={setIndex} />
          <DialogClose aria-label="Close" className={cn(control, "absolute top-4 right-4")}>
            <FiX className="h-5 w-5" />
          </DialogClose>
        </DialogContent>
      </Dialog>
    </section>
  );
}
