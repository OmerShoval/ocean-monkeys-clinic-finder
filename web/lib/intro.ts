"use client";

import { useSyncExternalStore } from "react";

/**
 * The opening on the home page. It plays once per page load and never stands
 * between someone and what they asked for: a link straight into the clinics,
 * the phone's back button and reduced motion all skip it.
 */
export type IntroPhase = "wait" | "play" | "done";

let phase: IntroPhase | null = null;
const listeners = new Set<() => void>();

const decide = (): IntroPhase => {
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  const skip =
    window.location.hash.length > 1 ||
    nav?.type === "back_forward" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return skip ? "done" : "play";
};

const read = () => (phase ??= decide());
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };

export const useIntro = () => useSyncExternalStore(subscribe, read, (): IntroPhase => "wait");

export function finishIntro() {
  if (phase === "done") return;
  phase = "done";
  listeners.forEach((cb) => cb());
}
