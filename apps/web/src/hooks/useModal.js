import { useEffect, useRef } from "react";

// Open modals, innermost last: Escape closes only the top one (map inside property modal)
const openModals = [];

const handleKeyDown = (event) => {
  if (event.key === "Escape" && openModals.length > 0) {
    openModals[openModals.length - 1].current();
  }
};

// Escape-to-close and background scroll lock for a mounted modal
export const useModal = (onClose) => {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    openModals.push(onCloseRef);
    if (openModals.length === 1) {
      document.addEventListener("keydown", handleKeyDown);
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      openModals.splice(openModals.indexOf(onCloseRef), 1);
      if (openModals.length === 0) {
        document.removeEventListener("keydown", handleKeyDown);
      }
      document.body.style.overflow = previousOverflow;
    };
  }, []);
};

// Spread on a backdrop element: closes only when the backdrop itself is clicked
export const backdropProps = (onClose) => ({
  onClick: (event) => {
    if (event.target === event.currentTarget) onClose();
  },
});
