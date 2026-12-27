import { useSyncExternalStore } from "react";

// Lets a story's star bar move the nav out of its way, since the stars' names show where the nav's
// links are. "peek": a star is being pointed at, and the nav returns afterwards. "jump": the page is
// scrolling to a section, and the nav stays hidden afterwards until you scroll up.

export type NavAway = "peek" | "jump" | null;

let away: NavAway = null;
const listeners = new Set<() => void>();

export const getNavAway = () => away;

export function setNavAway(next: NavAway) {
  if (next === away) return;
  away = next;
  listeners.forEach((listener) => listener());
}

export function useNavAway() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getNavAway,
    () => null,
  );
}
