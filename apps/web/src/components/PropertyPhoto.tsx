"use client";

import { useState, type ComponentProps } from "react";
import { FiHome } from "react-icons/fi";
import { cn } from "cn";
import { getImageSrc } from "@/lib/image";

type Props = Omit<ComponentProps<"img">, "src" | "alt"> & { url?: string; alt?: string };

// A listing photo from any host. A missing or dead link shows a placeholder, never a broken image
export function PropertyPhoto({ url, alt = "", className, ...props }: Props) {
  const src = getImageSrc(url);
  const [failedSrc, setFailedSrc] = useState("");

  if (!src || failedSrc === src) {
    return (
      <div
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        className={cn(
          "flex items-center justify-center bg-light-section-background text-medium-gray",
          className,
        )}
      >
        <FiHome className="size-1/4 max-h-10 max-w-10" aria-hidden="true" />
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- images come from any host
    <img
      decoding="async"
      {...props}
      // A photo can fail before React attaches onError, so check once on mount as well
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) setFailedSrc(src);
      }}
      src={src}
      alt={alt}
      onError={() => setFailedSrc(src)}
      className={cn("bg-light-section-background", className)}
    />
  );
}
