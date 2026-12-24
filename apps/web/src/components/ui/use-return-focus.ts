import { useRef } from "react";

// Radix returns focus to a dialog's own trigger. Dialogs opened from code have none, so closing one
// would drop keyboard users at the top of the page; this goes back to whatever had focus before
export function useReturnFocus() {
  const opener = useRef<Element>(null);
  return {
    onOpenAutoFocus: () => {
      opener.current = document.activeElement;
    },
    onCloseAutoFocus: (event: Event) => {
      const target = opener.current;
      if (!(target instanceof HTMLElement) || target === document.body || !target.isConnected)
        return;
      event.preventDefault();
      target.focus();
    },
  };
}
