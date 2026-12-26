"use client";

import { useSyncExternalStore } from "react";
import type { ViewId } from "@/components/bottom-nav";

/**
 * Which screen is on, kept in the address: no hash is the home page, and each
 * clinics screen has a hash of its own. That makes a screen shareable and lets
 * the phone's back button lead from the clinics home.
 */
export const VIEW_HASH: Record<ViewId, string> = {
  home:         "",
  stage:        "#clinics",
  destinations: "#destinations",
  calendar:     "#calendar",
};

export const currentView = (): ViewId => {
  const { hash } = window.location;
  return (Object.keys(VIEW_HASH) as ViewId[]).find((v) => v !== "home" && VIEW_HASH[v] === hash) ?? "home";
};

const listeners = new Set<() => void>();

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  window.addEventListener("hashchange", cb);
  window.addEventListener("popstate", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("hashchange", cb);
    window.removeEventListener("popstate", cb);
  };
};

export const useView = () => useSyncExternalStore(subscribe, currentView, (): ViewId => "home");

/**
 * Go to a screen. Moving between home and the clinics is a step back can undo;
 * moving inside the clinics is not, so one "back" always returns home.
 */
export function openView(next: ViewId) {
  const now = currentView();
  if (now === next) return;
  const url = window.location.pathname + window.location.search + VIEW_HASH[next];
  if (now === "home" || next === "home") window.history.pushState(null, "", url);
  else window.history.replaceState(null, "", url);
  listeners.forEach((cb) => cb());
}
