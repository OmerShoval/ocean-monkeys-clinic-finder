import { CLINICS } from "@/lib/clinics";
import { CLINIC_RANGES, clinicDateRange } from "@/lib/holidays";

/** A trip as the calendar sees it: dates, a theme colour and a photo. */
export interface CalEvent {
  id: string;
  /** Clinic whose details open when the event is tapped. */
  clinicId: string;
  name: string;
  nameHe: string;
  flag: string;
  start: string;
  end: string;
  color: string;
  image: string;
}

export const EVENTS: CalEvent[] = CLINIC_RANGES.flatMap((r) => {
  const c = CLINICS.find((x) => x.id === r.id);
  if (!c) return [];
  return [{
    id: r.id,
    clinicId: c.id,
    name: c.name,
    nameHe: c.nameHe,
    flag: c.flag,
    start: r.start,
    end: r.end,
    color: r.color,
    image: c.image,
  }];
});

export const eventsByDate: Record<string, CalEvent[]> = {};
EVENTS.forEach((e) => clinicDateRange(e.start, e.end).forEach((d) => (eventsByDate[d] ??= []).push(e)));

export const nightsBetween = (start: string, end: string) =>
  Math.round((Date.parse(end) - Date.parse(start)) / 86_400_000);
