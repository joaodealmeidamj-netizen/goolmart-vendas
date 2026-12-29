import { useSyncExternalStore } from "react";

/** Where the header logo sits, in window points, so the launch logo knows where to land. */
export type LogoRect = { x: number; y: number; size: number };

let target: LogoRect | null = null;
let landed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setLogoTarget(rect: LogoRect) {
  if (landed) return;
  target = rect;
  notify();
}

export function finishLaunch() {
  landed = true;
  notify();
}

const readTarget = () => target;
const readLanded = () => landed;
export const useLogoTarget = () => useSyncExternalStore(subscribe, readTarget, readTarget);
export const useLaunched = () => useSyncExternalStore(subscribe, readLanded, readLanded);
