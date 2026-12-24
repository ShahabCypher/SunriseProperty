"use client";

import type { ComponentProps } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { confirmLeave, useLeaveGuard } from "@/stores/leave-guard";

// A link that asks before leaving a form with unsaved edits.
// shortcut: the browser's own Back button isn't intercepted, the App Router has no hook for it yet
export function GuardedLink({ href, ...props }: ComponentProps<typeof Link> & { href: string }) {
  const router = useRouter();
  return (
    <Link
      href={href}
      {...props}
      onNavigate={(event) => {
        if (!useLeaveGuard.getState().dirty) return;
        event.preventDefault();
        confirmLeave(() => router.push(href));
      }}
    />
  );
}
