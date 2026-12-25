"use client";

import { useSyncExternalStore } from "react";

/**
 * The opening on the home page. It greets a person once, and never stands
 * between someone and their answer: people arriving from a search engine, a
 * link straight into the clinics, a way back from another page, the phone's back button and reduced motion
 * all skip it. `?opening` always plays it.
 */
export type IntroPhase = "wait" | "play" | "done";

let phase: IntroPhase | null = null;
const listeners = new Set<() => void>();

const SEEN_KEY = "om:opening";
const SEARCH = /(^|\.)(google|bing|duckduckgo|yahoo|ecosia|yandex)\./;

const seenBefore = () => {
  try { return !!window.localStorage.getItem(SEEN_KEY); } catch { return false; }
};
const fromSearch = () => {
  try { return SEARCH.test(new URL(document.referrer).hostname); } catch { return false; }
};

/** Coming home from another page of this site is not an arrival. */
const fromSite = () => {
  try { return new URL(document.referrer).origin === window.location.origin; } catch { return false; }
};

const decide = (): IntroPhase => {
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  if (new URLSearchParams(window.location.search).has("opening")) return "play";
  const skip =
    seenBefore() ||
    fromSearch() ||
    fromSite() ||
    window.location.hash.length > 1 ||
    nav?.type === "back_forward" ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return skip ? "done" : "play";
};

/** Someone coming back to a page they already know: it should simply be there. */
export const isReturn = () => {
  const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  return nav?.type === "back_forward" || fromSite();
};

const read = () => (phase ??= decide());
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };

export const useIntro = () => useSyncExternalStore(subscribe, read, (): IntroPhase => "wait");

export function finishIntro() {
  if (phase === "done") return;
  phase = "done";
  try { window.localStorage.setItem(SEEN_KEY, "1"); } catch { /* private mode */ }
  listeners.forEach((cb) => cb());
}
