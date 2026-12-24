import { useEffect, useEffectEvent, useState } from "react";

// A search box tied to the URL: typing is debounced so each keystroke doesn't hit the API, and the
// box follows the URL when it changes from outside (Back, a link)
export function useSearchInput(urlValue: string, onSearch: (value: string) => void) {
  const [input, setInput] = useState(urlValue);
  const [synced, setSynced] = useState(urlValue);
  if (synced !== urlValue) {
    setSynced(urlValue);
    if (input.trim() !== urlValue) setInput(urlValue);
  }

  const search = useEffectEvent(onSearch);
  useEffect(() => {
    if (input.trim() === urlValue) return;
    const timer = setTimeout(() => search(input.trim()), 300);
    return () => clearTimeout(timer);
  }, [input, urlValue]);

  return [input, setInput] as const;
}
