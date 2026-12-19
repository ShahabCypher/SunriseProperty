"use client";

import { useEffect, useState } from "react";
import { cn } from "cn";

// Crossfades through the given images every 3s, looping; holds the first one under reduced motion
export function HeroSlideshow({ images }: { images: string[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (images.length < 2 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % images.length), 3000);
    return () => clearInterval(id);
  }, [images.length]);

  return (
    <div className="absolute inset-0" aria-hidden="true">
      {images.map(
        (src, i) =>
          // Mount each image just before its turn so the page doesn't fetch them all up front
          i <= index + 1 && (
            // eslint-disable-next-line @next/next/no-img-element -- images come from any host
            <img
              key={src + i}
              src={src}
              alt=""
              decoding="async"
              className={cn(
                "absolute inset-0 h-full w-full object-cover transition-opacity duration-1000",
                i === index ? "opacity-100" : "opacity-0",
              )}
            />
          ),
      )}
    </div>
  );
}
