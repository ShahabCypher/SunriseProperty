"use client";

import { FiShare2 } from "react-icons/fi";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

// The device's own share menu where there is one, otherwise the link is copied
export function ShareButton({ title }: { title: string }) {
  const share = async () => {
    const url = window.location.origin + window.location.pathname;
    if (navigator.share) {
      // Rejects when the menu is closed without sharing, which is fine
      await navigator.share({ title, url }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy the link. You can copy it from the address bar.");
    }
  };

  return (
    <Button type="button" variant="outline" onClick={share}>
      <FiShare2 /> Share
    </Button>
  );
}
