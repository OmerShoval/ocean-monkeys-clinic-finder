"use client";

import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { X } from "lucide-react";
import { CLINICS, destinationOf, type Clinic } from "@/lib/clinics";
import { EVENTS, eventsByDate, type CalEvent } from "@/lib/events";
import { EventMonth, HE_MONTHS, EN_MONTHS, HOLIDAY_COLOR, holidayMap, type DayInfo } from "@/components/event-month";
import { DestinationSheet } from "@/components/destination-sheet";
import { useLang } from "@/lib/lang-context";

const BG = "#1c1c1c";
const HEAD = "#262626";

const MONTHS_SEQ = [
  { year: 2026, month: 8  },
  { year: 2026, month: 9  },
  { year: 2026, month: 10 },
  { year: 2026, month: 11 },
  { year: 2027, month: 0  },
  { year: 2027, month: 1  },
];

const TODAY = new Date().toISOString().slice(0, 10);
const eventsFor = (ds: string) => eventsByDate[ds] ?? [];
const shortDate = (ds: string) => `${Number(ds.slice(8))}.${Number(ds.slice(5, 7))}`;

/* ── Selected-day detail card ── */
function DayDetail({ dateStr, onClose, onEvent }: { dateStr: string; onClose: () => void; onEvent: (e: CalEvent) => void }) {
  const { lang } = useLang();
  const he = lang === "he";
  const events = eventsFor(dateStr);
  const holidays = holidayMap[dateStr] ?? [];
  const [y, m, d] = dateStr.split("-").map(Number);
  const MONTHS = he ? HE_MONTHS : EN_MONTHS;
  const label = he ? `${d} ${MONTHS[m - 1]} ${y}` : `${MONTHS[m - 1]} ${d}, ${y}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 4, scale: 0.97 }}
      transition={{ duration: 0.22 }}
      className="mx-4 mb-3 rounded-3xl overflow-hidden flex-shrink-0"
      style={{ background: HEAD, boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)", direction: he ? "rtl" : "ltr" }}
    >
      <div className="flex items-center justify-between px-4 py-2.5" style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
        <span className="font-bold text-[14px]" style={{ color: "#fff" }}>{label}</span>
        <button onClick={onClose} aria-label={he ? "סגור" : "Close"} className="w-7 h-7 rounded-full flex items-center justify-center border-0 cursor-pointer" style={{ background: "rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.7)" }}>
          <X className="size-4" />
        </button>
      </div>
      <div className="px-3 py-3 flex flex-col gap-2">
        {events.map((e) => (
          <button
            key={e.id}
            onClick={() => onEvent(e)}
            className="flex items-center gap-3 rounded-2xl p-2 border-0 cursor-pointer text-start"
            style={{ background: `${e.color}22`, boxShadow: `inset 0 0 0 1px ${e.color}66`, color: "#fff" }}
          >
            <span className="w-11 h-11 rounded-full overflow-hidden flex-shrink-0" style={{ boxShadow: `0 0 0 2px ${e.color}` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={e.image} alt="" className="w-full h-full object-cover" />
            </span>
            <span className="flex-1 min-w-0">
              <span className="block font-bold text-[13.5px] truncate">{e.flag} {he ? e.nameHe : e.name}</span>
              <span className="block text-[11.5px]" style={{ color: "rgba(255,255,255,0.6)" }}>{shortDate(e.start)} – {shortDate(e.end)}</span>
            </span>
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-full flex-shrink-0" style={{ background: e.color, color: "#fff" }}>
              {he ? "פרטים" : "Details"}
            </span>
          </button>
        ))}
        {holidays.map((h, i) => (
          <div key={i} className="flex items-center gap-3 rounded-2xl px-3 py-2" style={{ background: "rgba(255,255,255,0.05)" }}>
            <span className="text-[20px] flex-shrink-0">{h.emoji}</span>
            <div className="flex-1">
              <div className="font-bold text-[13.5px]" style={{ color: "#fff" }}>{he ? h.labelHe : h.label}</div>
              <div className="text-[11.5px]" style={{ color: "rgba(255,255,255,0.55)" }}>
                {h.kind === "hebrew" ? (he ? "חג יהודי" : "Jewish holiday") : (he ? "אירוע עולמי" : "World event")}
              </div>
            </div>
            <span className="w-2 h-2 rounded-full" style={{ background: HOLIDAY_COLOR[h.kind as "hebrew" | "world"] }} />
          </div>
        ))}
      </div>
    </motion.div>
  );
}

export function CalendarView() {
  const { lang } = useLang();
  const he = lang === "he";
  const [selected, setSelected] = useState<string | null>(null);
  const [openClinic, setOpenClinic] = useState<Clinic | null>(null);
  const openDest = openClinic ? destinationOf(openClinic.id) : undefined;

  const handleDay = (info: DayInfo) => setSelected((s) => (s === info.dateStr ? null : info.dateStr));
  const openEvent = (e: CalEvent) => setOpenClinic(CLINICS.find((c) => c.id === e.clinicId) ?? null);

  return (
    <div className="h-full flex flex-col overflow-hidden" style={{ background: BG, color: "#fff" }}>

      {/* Header */}
      <div className="flex-shrink-0" style={{ background: HEAD, borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="px-5 pb-3" style={{ paddingTop: "max(56px, calc(var(--sat) + 44px))", direction: he ? "rtl" : "ltr" }}>
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
            <h1 className="font-black text-[34px] leading-tight" style={{ fontFamily: "var(--font-heebo)", letterSpacing: "-0.025em" }}>
              {he ? "לוח אירועים" : "Events Calendar"}
            </h1>
            <p className="text-sm mt-0.5" style={{ color: "rgba(255,255,255,0.55)" }}>
              {he ? "ספטמבר 2026 – פברואר 2027" : "Sep 2026 – Feb 2027"}
            </p>
          </motion.div>
        </div>

        {/* Every trip, with its own colour and photo */}
        <div className="scroll-x pb-3" style={{ direction: he ? "rtl" : "ltr" }}>
          <div className="flex gap-3 px-5" style={{ width: "max-content" }}>
            {EVENTS.map((e, i) => (
              <motion.button
                key={e.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.04 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => openEvent(e)}
                className="flex flex-col items-center gap-1.5 border-0 cursor-pointer p-0"
                style={{ background: "transparent", color: "#fff", width: 62 }}
              >
                <span className="relative w-14 h-14 rounded-full overflow-hidden" style={{ boxShadow: `0 0 0 2.5px ${e.color}, 0 0 0 4.5px ${HEAD}, 0 0 0 5.5px ${e.color}55` }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={e.image} alt="" className="w-full h-full object-cover" />
                  <span className="absolute bottom-0 inset-x-0 text-center text-[13px] leading-none pb-1">{e.flag}</span>
                </span>
                <span className="text-[10.5px] font-bold leading-tight text-center">{shortDate(e.start)}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Legend */}
        <div className="flex gap-4 px-5 pb-3" style={{ direction: he ? "rtl" : "ltr" }}>
          {[
            { color: "linear-gradient(90deg,#0e7fa8,#10b870,#e06010,#c030c0)", labelHe: "טיול (צבע לכל טיול)", labelEn: "Trip (own colour)" },
            { color: HOLIDAY_COLOR.hebrew, labelHe: "חגים", labelEn: "Jewish holidays" },
            { color: HOLIDAY_COLOR.world,  labelHe: "אירועי עולם", labelEn: "World events" },
          ].map(({ color, labelHe, labelEn }) => (
            <div key={labelEn} className="flex items-center gap-1.5 text-[11px]" style={{ color: "rgba(255,255,255,0.6)" }}>
              <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: color }} />
              {he ? labelHe : labelEn}
            </div>
          ))}
        </div>
      </div>

      {/* Day detail sits outside the scroller so it stays in view */}
      <div className="flex-shrink-0 pt-3">
          <AnimatePresence mode="wait">
            {selected && (
              <DayDetail key={selected} dateStr={selected} onClose={() => setSelected(null)} onEvent={openEvent} />
            )}
          </AnimatePresence>
      </div>

      {/* Scrollable months */}
      <div className="scroll-y flex-1 min-h-0 pt-2" style={{ paddingBottom: "var(--nav-pad)" }}>
        <div className="px-3" style={{ direction: he ? "rtl" : "ltr" }}>
          {MONTHS_SEQ.map(({ year, month }, i) => (
            <motion.div
              key={`${year}-${month}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: i * 0.06 }}
            >
              <EventMonth
                year={year}
                month={month}
                lang={lang}
                eventsFor={eventsFor}
                selected={selected}
                onDay={handleDay}
                today={TODAY}
              />
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {openClinic && openDest && (
          <DestinationSheet
            key={openClinic.id}
            destination={openDest}
            initialClinicId={openClinic.id}
            onClose={() => setOpenClinic(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
