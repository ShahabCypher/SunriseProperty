"use client";

import { useState } from "react";
import { cn } from "cn";

// Long descriptions start folded, so photos, facts and the map stay within reach
const LONG = 600;

export function PropertyDescription({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > LONG;

  return (
    <>
      <p
        id="property-description"
        className={cn(
          "max-w-prose leading-relaxed whitespace-pre-line text-medium-gray",
          long && !open && "line-clamp-6",
        )}
      >
        {text}
      </p>
      {long && (
        <button
          type="button"
          aria-expanded={open}
          aria-controls="property-description"
          onClick={() => setOpen(!open)}
          className="mt-2 py-2 font-medium text-gold-text underline underline-offset-4 hover:text-primary-dark"
        >
          {open ? "Read less" : "Read more"}
        </button>
      )}
    </>
  );
}
