"use client";

import { motion, AnimatePresence } from "motion/react";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Map as MapIcon, CalendarDays, SquarePlus, MessageCircle } from "lucide-react";
import { clinicsOf, wa, type Clinic, type Destination } from "@/lib/clinics";
import { HOLIDAYS } from "@/lib/holidays";
import { EVENTS, nightsBetween } from "@/lib/events";
import { EventMonth, HOLIDAY_COLOR, monthsBetween } from "@/components/event-month";
import { useLang } from "@/lib/lang-context";

type Tab = "info" | "dates" | "join";

const SHEET_BG = "#1f1f1f";
const HEAD_BG = "#2a2a2a";

/**
 * Dark, app-like popup for one destination: a header, three icon tabs
 * (overview · dates calendar · join), and a window switcher when the
 * destination runs more than one trip.
 */
export function DestinationSheet({
  destination, initialClinicId, onClose,
}: {
  destination: Destination;
  initialClinicId?: string;
  onClose: () => void;
}) {
  const { lang } = useLang();
  const he = lang === "he";
  const clinics = clinicsOf(destination);
  const [clinicId, setClinicId] = useState(initialClinicId ?? clinics[0]?.id);
  const [tab, setTab] = useState<Tab>("info");
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const clinic = clinics.find((c) => c.id === clinicId) ?? clinics[0];
  if (!clinic) return null;

  const Back = he ? ChevronRight : ChevronLeft;
  const TABS: { id: Tab; icon: typeof MapIcon; label: string }[] = [
    { id: "info",  icon: MapIcon,          label: he ? "סקירה" : "Overview" },
    { id: "dates", icon: CalendarDays, label: he ? "תאריכים" : "Dates" },
    { id: "join",  icon: SquarePlus,   label: he ? "הצטרפות" : "Join" },
  ];

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60]"
        style={{ background: "rgba(0,0,0,0.5)", backdropFilter: "blur(6px)", WebkitBackdropFilter: "blur(6px)" }}
        onClick={onClose}
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={he ? destination.countryHe : destination.country}
        initial={{ y: "100%", opacity: 0.6 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: "100%", opacity: 0.6 }}
        transition={{ type: "spring", stiffness: 340, damping: 34 }}
        className="fixed z-[70] inset-x-0 bottom-0 mx-auto flex flex-col overflow-hidden sm:bottom-6"
        style={{
          width: "min(440px, 100vw)",
          maxHeight: "min(88vh, 820px)",
          borderRadius: "36px 36px 0 0",
          background: SHEET_BG,
          color: "#fff",
          direction: he ? "rtl" : "ltr",
          boxShadow: "0 -12px 60px rgba(0,0,0,0.45)",
          paddingBottom: "max(12px, env(safe-area-inset-bottom))",
        }}
      >
        {/* Header */}
        <div style={{ background: HEAD_BG }}>
          <div className="flex justify-center pt-2.5">
            <div className="w-10 h-1 rounded-full" style={{ background: "rgba(255,255,255,0.22)" }} />
          </div>
          <div className="flex items-center justify-between px-3 pt-2 pb-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
            <button
              onClick={onClose}
              aria-label={he ? "סגור" : "Close"}
              className="w-10 h-10 flex items-center justify-center rounded-full border-0 cursor-pointer"
              style={{ background: "transparent", color: "#fff" }}
            >
              <Back className="size-6" />
            </button>
            <div className="font-bold text-[17px] tracking-tight">
              {he ? destination.countryHe : destination.country}
            </div>
            <div className="w-10 h-10 flex items-center justify-center text-[22px]">{destination.flag}</div>
          </div>

          {/* Icon tabs */}
          <div className="grid grid-cols-3">
            {TABS.map(({ id, icon: Icon, label }) => {
              const on = tab === id;
              return (
                <button
                  key={id}
                  onClick={() => setTab(id)}
                  aria-label={label}
                  aria-pressed={on}
                  className="relative flex flex-col items-center gap-1 pt-3 pb-2.5 border-0 cursor-pointer"
                  style={{ background: "transparent", color: on ? clinic.accentColor : "rgba(255,255,255,0.55)" }}
                >
                  <Icon className="size-6" strokeWidth={1.8} style={on ? { filter: "brightness(1.35)" } : undefined} />
                  <span className="text-[10.5px] font-medium">{label}</span>
                  {on && (
                    <motion.span
                      layoutId="dest-tab-underline"
                      className="absolute bottom-0 inset-x-6 h-[2px] rounded-full"
                      style={{ background: clinic.accentColor, filter: "brightness(1.35)" }}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Window switcher */}
        {clinics.length > 1 && (
          <div className="flex gap-2 px-4 pt-3">
            {clinics.map((c, i) => {
              const on = c.id === clinic.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setClinicId(c.id)}
                  className="flex-1 rounded-2xl px-3 py-2 border-0 cursor-pointer text-start"
                  style={{
                    background: on ? `${c.accentColor}33` : "rgba(255,255,255,0.06)",
                    boxShadow: on ? `inset 0 0 0 1.5px ${c.accentColor}` : "none",
                    color: "#fff",
                  }}
                >
                  <div className="text-[11px] font-bold" style={{ color: "rgba(255,255,255,0.6)" }}>
                    {he ? `חלון ${i + 1}` : `Window ${i + 1}`}
                  </div>
                  <div className="text-[13px] font-bold">{he ? c.datesHe : c.dates}</div>
                </button>
              );
            })}
          </div>
        )}

        {/* Body */}
        <div className="scroll-y flex-1 min-h-0 px-4 pt-4 pb-2">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${tab}-${clinic.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              {tab === "info"  && <InfoTab clinic={clinic} onJoin={() => setTab("join")} />}
              {tab === "dates" && <DatesTab clinic={clinic} />}
              {tab === "join"  && <JoinTab clinic={clinic} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </>
  );
}

function StatusChip({ clinic }: { clinic: Clinic }) {
  const { lang } = useLang();
  const label = lang === "he"
    ? { open: "מקומות פנויים", full: "מלא · רשימת המתנה", soon: "בקרוב" }[clinic.status]
    : { open: "Spots open", full: "Full · Waitlist", soon: "Coming soon" }[clinic.status];
  const color = { open: "#3ddc84", full: "#ff6b5b", soon: "#bbbbbb" }[clinic.status];
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full" style={{ background: `${color}22`, color }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}

function InfoTab({ clinic, onJoin }: { clinic: Clinic; onJoin: () => void }) {
  const { lang } = useLang();
  const he = lang === "he";
  const WAVES: Record<string, string> = he
    ? { reef: "🪸 ריף", point: "🌀 פוינט", mellow: "🏖️ חוף" }
    : { reef: "🪸 Reef", point: "🌀 Point", mellow: "🏖️ Beach" };
  const LEVELS: Record<string, string> = he
    ? { beginner: "מתחילים", intermediate: "בינוניים", advanced: "מתקדמים" }
    : { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };

  return (
    <div>
      <div className="relative overflow-hidden" style={{ height: 180, borderRadius: 22, background: "#111" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={clinic.image} alt={he ? clinic.nameHe : clinic.name} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 60%)" }} />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <div className="font-black text-[19px] leading-tight">{clinic.flag} {he ? clinic.nameHe : clinic.name}</div>
          <div className="text-[12px] mt-0.5" style={{ color: "rgba(255,255,255,0.72)" }}>📍 {he ? clinic.locHe : clinic.loc}</div>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mt-3">
        <StatusChip clinic={clinic} />
        <Chip>📅 {he ? clinic.datesHe : clinic.dates}</Chip>
        {clinic.waves.map((w) => <Chip key={w}>{WAVES[w]}</Chip>)}
      </div>

      <p className="text-[14px] leading-relaxed mt-3" style={{ color: "rgba(255,255,255,0.82)" }}>
        {he ? clinic.descHe : clinic.desc}
      </p>

      <div className="mt-3 text-[11px] font-bold" style={{ color: "rgba(255,255,255,0.5)" }}>{he ? "רמה" : "Level"}</div>
      <div className="flex flex-wrap gap-1.5 mt-1.5">
        {clinic.levels.map((l) => <Chip key={l} accent={clinic.accentColor}>{LEVELS[l]}</Chip>)}
      </div>

      <div className="flex flex-wrap gap-1.5 mt-3">
        {(he ? clinic.tagsHe : clinic.tags).map((t) => <Chip key={t}>{t}</Chip>)}
      </div>

      <button
        onClick={onJoin}
        className="mt-4 w-full rounded-2xl py-3.5 font-black text-[14px] border-0 cursor-pointer"
        style={{ background: clinic.gradient, color: "#fff" }}
      >
        {he ? "אני רוצה להצטרף" : "I want to join"}
      </button>
    </div>
  );
}

function DatesTab({ clinic }: { clinic: Clinic }) {
  const { lang } = useLang();
  const he = lang === "he";
  const events = EVENTS.filter((e) => e.clinicId === clinic.id && e.start === clinic.start);
  const nights = nightsBetween(clinic.start, clinic.end);
  const holidays = HOLIDAYS.filter((h) => h.kind !== "clinic" && h.date >= clinic.start && h.date <= clinic.end);

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div>
          <div className="font-bold text-[15px]">{he ? clinic.datesHe : clinic.dates}</div>
          <div className="text-[12px]" style={{ color: "rgba(255,255,255,0.6)" }}>
            {he ? `${nights} לילות` : `${nights} nights`}
          </div>
        </div>
        <span className="w-3 h-3 rounded-full" style={{ background: clinic.accentColor, boxShadow: `0 0 12px ${clinic.accentColor}` }} />
      </div>
      {monthsBetween(clinic.start, clinic.end).map(({ year, month }) => (
        <EventMonth
          key={`${year}-${month}`}
          year={year}
          month={month}
          lang={lang}
          compact
          eventsFor={(ds) => events.filter((e) => ds >= e.start && ds <= e.end)}
        />
      ))}
      {holidays.length > 0 && (
        <div className="flex flex-col gap-2 mt-1">
          {holidays.map((h) => (
            <div key={h.date + h.label} className="flex items-center gap-2 text-[12.5px]" style={{ color: "rgba(255,255,255,0.78)" }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: HOLIDAY_COLOR[h.kind as "hebrew" | "world"] }} />
              <span>{h.emoji}</span>
              <span>{he ? h.labelHe : h.label}</span>
              <span style={{ color: "rgba(255,255,255,0.45)" }}>· {h.date.slice(8)}/{h.date.slice(5, 7)}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function JoinTab({ clinic }: { clinic: Clinic }) {
  const { lang } = useLang();
  const he = lang === "he";
  const full = clinic.status === "full";
  return (
    <div className="flex flex-col items-center text-center pt-2">
      <div className="relative w-24 h-24 rounded-full overflow-hidden" style={{ boxShadow: `0 0 0 3px ${clinic.accentColor}, 0 10px 30px ${clinic.accentColor}55` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={clinic.image} alt="" className="w-full h-full object-cover" />
      </div>
      <div className="font-black text-[18px] mt-4">{clinic.flag} {he ? clinic.nameHe : clinic.name}</div>
      <div className="text-[13px] mt-1" style={{ color: "rgba(255,255,255,0.6)" }}>{he ? clinic.datesHe : clinic.dates}</div>
      <div className="mt-3"><StatusChip clinic={clinic} /></div>
      <p className="text-[13.5px] leading-relaxed mt-4 max-w-[300px]" style={{ color: "rgba(255,255,255,0.75)" }}>
        {full
          ? he ? "הטיול מלא כרגע. כתבו לעומר ותיכנסו לרשימת ההמתנה, מקומות מתפנים." : "This trip is full right now. Message Omer to join the waitlist, spots do open up."
          : he ? "ההרשמה דרך וואטסאפ. ההודעה כבר כתובה, רק לשלוח." : "Sign-up is on WhatsApp. The message is already written, just send it."}
      </p>
      <a
        href={wa(clinic.waMsg)}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-5 flex items-center justify-center gap-2 w-full rounded-2xl py-4 font-black text-[15px] no-underline"
        style={{ background: clinic.gradient, color: "#fff" }}
      >
        <MessageCircle className="size-5" />
        {full ? (he ? "הצטרפות לרשימת המתנה" : "Join the waitlist") : (he ? "שלח הודעה לעומר" : "Message Omer")}
      </a>
    </div>
  );
}

function Chip({ children, accent }: { children: React.ReactNode; accent?: string }) {
  return (
    <span
      className="text-[11px] font-medium px-2.5 py-1 rounded-full"
      style={{
        background: accent ? `${accent}2e` : "rgba(255,255,255,0.08)",
        color: "rgba(255,255,255,0.88)",
        boxShadow: accent ? `inset 0 0 0 1px ${accent}88` : undefined,
      }}
    >
      {children}
    </span>
  );
}
