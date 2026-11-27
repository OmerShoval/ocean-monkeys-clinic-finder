"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};
const clientDay = () => new Date().toISOString().slice(0, 10);

/**
 * Today as "YYYY-MM-DD", read in the browser only. The server (and the first
 * hydration pass) gets "", which every date helper treats as "not known yet",
 * so a page built last month never disagrees with the visitor's clock.
 */
export const useToday = () => useSyncExternalStore(noop, clientDay, () => "");
