import type { KeyboardEvent } from "react";

// Makes a non-button element (e.g. a card) clickable by keyboard as well as mouse
export const clickableProps = (onActivate: () => void) => ({
  role: "button" as const,
  tabIndex: 0,
  onClick: onActivate,
  onKeyDown: (event: KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onActivate();
    }
  },
});
