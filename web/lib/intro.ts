"use client";

import { useSyncExternalStore } from "react";
import { linkedClinic } from "@/lib/view-route";

/**
 * The opening on the home page. It plays every time someone lands on home: a
 * first visit, the way back from another page, the home tab. Only people who
 * asked their device for less motion, and people who followed a link to one
 * clinic, go straight to the page. A tap skips it.
 */
export type IntroPhase = "wait" | "play" | "done";

let phase: IntroPhase | null = null;
const listeners = new Set<() => void>();

const set = (next: IntroPhase) => {
  if (phase === next) return;
  phase = next;
  listeners.forEach((cb) => cb());
};
const start = (): IntroPhase =>
  linkedClinic() || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "done" : "play";

const read = () => (phase ??= start());
const subscribe = (cb: () => void) => { listeners.add(cb); return () => { listeners.delete(cb); }; };

export const useIntro = () => useSyncExternalStore(subscribe, read, (): IntroPhase => "wait");

export const finishIntro = () => set("done");
/** The next home on screen opens with it again. */
export const rewindIntro = () => set(start());
