"use client";

import { MotionConfig } from "motion/react";
import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";

/**
 * Motion preferences for the whole site.
 * - Visitors can pause all motion with the toggle (remembered in localStorage).
 * - If the operating system asks for reduced motion, we never animate.
 * `allowed` is false in either case and every animated component falls back
 * to a still version.
 */
export const MOTION_STORAGE_KEY = "brikkhyaa-motion";

const listeners = new Set<() => void>();

function readPaused() {
  try {
    return localStorage.getItem(MOTION_STORAGE_KEY) === "paused";
  } catch {
    return false;
  }
}

function subscribePaused(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function writePaused(paused: boolean) {
  try {
    localStorage.setItem(MOTION_STORAGE_KEY, paused ? "paused" : "on");
  } catch {
    /* private mode — preference lasts for this page only */
  }
  listeners.forEach((l) => l());
}

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia(REDUCED_QUERY);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

type MotionState = {
  /** True when animations may run. */
  allowed: boolean;
  paused: boolean;
  reduced: boolean;
  setPaused: (paused: boolean) => void;
};

const MotionContext = createContext<MotionState>({
  allowed: true,
  paused: false,
  reduced: false,
  setPaused: () => {},
});

export function MotionProvider({ children }: { children: ReactNode }) {
  const paused = useSyncExternalStore(subscribePaused, readPaused, () => false);
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false,
  );
  const allowed = !paused && !reduced;

  useEffect(() => {
    document.documentElement.dataset.motion = allowed ? "on" : "off";
  }, [allowed]);

  return (
    <MotionContext.Provider value={{ allowed, paused, reduced, setPaused: writePaused }}>
      <MotionConfig reducedMotion={allowed ? "never" : "always"}>{children}</MotionConfig>
    </MotionContext.Provider>
  );
}

export const useMotionPrefs = () => useContext(MotionContext);

/** Runs before the page paints so the first frame already respects the preference. */
export const motionBootScript = `(function(){try{var p=localStorage.getItem('${MOTION_STORAGE_KEY}')==='paused';var r=window.matchMedia('${REDUCED_QUERY}').matches;document.documentElement.dataset.motion=(p||r)?'off':'on'}catch(e){document.documentElement.dataset.motion='on'}})();`;
