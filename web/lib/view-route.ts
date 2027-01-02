"use client";

import { useSyncExternalStore } from "react";
import type { ViewId } from "@/components/bottom-nav";
import { CLINICS } from "@/lib/clinics";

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
 * A link to one clinic: `/#clinic-<id>` (an id in lib/clinics.ts) opens that
 * clinic, ready to book, over the home page. Surf Life Book's chat links here,
 * so an id that is out there must keep working. An unknown one is just home.
 */
const CLINIC_HASH = "#clinic-";
export const linkedClinic = (): string | null => {
  const { hash } = window.location;
  if (!hash.startsWith(CLINIC_HASH)) return null;
  const id = hash.slice(CLINIC_HASH.length);
  return CLINICS.some((c) => c.id === id) ? id : null;
};
export const useLinkedClinic = () => useSyncExternalStore(subscribe, linkedClinic, () => null);

/** The linked clinic was closed: the address is plain home again. */
export function dropLinkedClinic() {
  if (!linkedClinic()) return;
  window.history.replaceState(null, "", window.location.pathname + window.location.search);
  listeners.forEach((cb) => cb());
}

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
