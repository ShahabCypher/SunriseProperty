import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// A string remembered in localStorage across visits (e.g. grid or list view); the server renders the fallback
export function useStoredState(key: string, fallback: string) {
  const value = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key) ?? fallback,
    () => fallback,
  );
  const setValue = (next: string) => {
    localStorage.setItem(key, next);
    listeners.forEach((listener) => listener());
  };
  return [value, setValue] as const;
}
