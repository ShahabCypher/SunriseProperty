"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";
import { cn } from "cn";

const noSubscribe = () => () => {};

// Lists save their query string under `storageKey`, so going back keeps the visitor's filters
export function BackLink({
  href,
  storageKey,
  label,
  className,
  iconOnly = false,
}: {
  href: string;
  storageKey: string;
  label: string;
  className?: string;
  iconOnly?: boolean;
}) {
  const query = useSyncExternalStore(
    noSubscribe,
    () => sessionStorage.getItem(storageKey) ?? "",
    () => "",
  );
  return (
    <Link
      href={href + query}
      aria-label={iconOnly ? label : undefined}
      className={cn("inline-flex items-center gap-2", className)}
    >
      <FiArrowLeft className="h-5 w-5" aria-hidden="true" />
      {!iconOnly && label}
    </Link>
  );
}

export const rememberListQuery = (storageKey: string, search: string) =>
  sessionStorage.setItem(storageKey, search ? `?${search.replace(/^\?/, "")}` : "");
