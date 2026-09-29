"use client";

import { motion } from "motion/react";
import { HOLIDAYS, type Holiday } from "@/lib/holidays";
import type { CalEvent } from "@/lib/events";

export const HE_MONTHS = ["ינואר","פברואר","מרץ","אפריל","מאי","יוני","יולי","אוגוסט","ספטמבר","אוקטובר","נובמבר","דצמבר"];
export const EN_MONTHS = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const HE_DAYS = ["א׳","ב׳","ג׳","ד׳","ה׳","ו׳","ש׳"];
const EN_DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

export const holidayMap: Record<string, Holiday[]> = {};
HOLIDAYS.filter((h) => h.kind !== "clinic").forEach((h) => (holidayMap[h.date] ??= []).push(h));

export const HOLIDAY_COLOR = { hebrew: "#8B6FF0", world: "#F0A830" } as const;

const pad = (n: number) => String(n).padStart(2, "0");
export const toDS = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

export interface DayInfo { dateStr: string; events: CalEvent[]; holidays: Holiday[] }

/**
 * A dark month grid. Trip days are circles in the trip's theme colour; the
 * first and last day of a trip carry its photo, ringed in that colour.
 */
export function EventMonth({
  year, month, lang, eventsFor, selected, onDay, today, compact = false,
}: {
  year: number;
  month: number;
  lang: "he" | "en";
  eventsFor: (dateStr: string) => CalEvent[];
  selected?: string | null;
  onDay?: (d: DayInfo) => void;
  today?: string;
  compact?: boolean;
}) {
  const dim = new Date(year, month + 1, 0).getDate();
  const fill = new Date(year, month, 1).getDay();
  const MONTHS = lang === "he" ? HE_MONTHS : EN_MONTHS;
  const DAYS = lang === "he" ? HE_DAYS : EN_DAYS;
  const size = compact ? 34 : 40;

  const cells: (DayInfo & { day: number } | null)[] = Array(fill).fill(null);
  for (let d = 1; d <= dim; d++) {
    const ds = toDS(year, month, d);
    cells.push({ day: d, dateStr: ds, events: eventsFor(ds), holidays: holidayMap[ds] ?? [] });
  }

  return (
    <div className={compact ? "mb-4" : "mb-9"}>
      <div
        className="text-center font-bold mb-3"
        style={{ fontSize: compact ? 15 : 18, color: "#fff", letterSpacing: "-0.01em" }}
      >
        {MONTHS[month]} {year}
      </div>
      <div className="grid grid-cols-7 mb-1">
        {DAYS.map((d) => (
          <div key={d} className="text-center font-medium py-1.5" style={{ fontSize: compact ? 11 : 13, color: "rgba(255,255,255,0.72)" }}>
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7" style={{ rowGap: compact ? 4 : 8 }}>
        {cells.map((c, i) => {
          if (!c) return <div key={`e${i}`} style={{ height: size }} />;
          const ev = c.events[0];
          const edge = ev && (c.dateStr === ev.start || c.dateStr === ev.end);
          const isSel = selected === c.dateStr;
          const isToday = today === c.dateStr;
          const hol = c.holidays[0];
          const tappable = !!onDay && (c.events.length > 0 || c.holidays.length > 0);

          return (
            <div key={c.dateStr} className="flex justify-center">
              <motion.button
                type="button"
                whileTap={tappable ? { scale: 0.88 } : undefined}
                onClick={() => tappable && onDay?.(c)}
                className="relative flex items-center justify-center rounded-full border-0 p-0"
                style={{
                  width: size, height: size,
                  cursor: tappable ? "pointer" : "default",
                  background: ev ? (edge ? "#111" : `${ev.color}55`) : "transparent",
                  boxShadow: isSel
                    ? "0 0 0 2px #fff"
                    : ev
                      ? `0 0 0 ${edge ? 2 : 1.5}px ${ev.color}${edge ? "" : "aa"}`
                      : isToday ? "inset 0 0 0 1.5px rgba(255,255,255,0.55)" : "none",
                  overflow: "hidden",
                }}
                aria-label={c.dateStr}
              >
                {edge && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={ev.image} alt="" className="absolute inset-0 w-full h-full object-cover" style={{ opacity: 0.85 }} />
                )}
                <span
                  className="relative font-medium"
                  style={{
                    fontSize: compact ? 12.5 : 14,
                    color: "#fff",
                    textShadow: edge ? "0 1px 3px rgba(0,0,0,0.9)" : undefined,
                  }}
                >
                  {c.day}
                </span>
                {hol && (
                  <span
                    className="absolute rounded-full"
                    style={{
                      width: 5, height: 5, bottom: 3,
                      background: HOLIDAY_COLOR[hol.kind as "hebrew" | "world"],
                      boxShadow: "0 0 0 1.5px #1f1f1f",
                    }}
                  />
                )}
              </motion.button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Every [year, month] a date range touches, in order. */
export function monthsBetween(start: string, end: string): { year: number; month: number }[] {
  const [sy, sm] = start.split("-").map(Number);
  const [ey, em] = end.split("-").map(Number);
  const out: { year: number; month: number }[] = [];
  for (let y = sy, m = sm - 1; y < ey || (y === ey && m <= em - 1); m === 11 ? (y++, (m = 0)) : m++) {
    out.push({ year: y, month: m });
  }
  return out;
}
