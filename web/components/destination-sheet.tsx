"use client";

import { motion, AnimatePresence } from "motion/react";
import { useEffect, useState } from "react";
import { Check, ChevronLeft, ChevronRight, Map as MapIcon, CalendarDays, SquarePlus, MessageCircle } from "lucide-react";
import {
  GROUPS, clinicsOf, destinationOf, isPast, isPrebook, isRunning, prebookSeason, prebookYear, statusColor, statusText, wa,
  type Clinic, type Destination, type GroupKind,
} from "@/lib/clinics";
import { factsOf, usd } from "@/lib/trips";
import { BOARD_LABEL, directionLabel, profileOf } from "@/lib/locations";
import { useToday } from "@/lib/today";
import { HOLIDAYS } from "@/lib/holidays";
import { EVENTS, nightsBetween } from "@/lib/events";
import { EventMonth, HOLIDAY_COLOR, monthsBetween } from "@/components/event-month";
import { useLang } from "@/lib/lang-context";
import { REMOTE_COACHING_URL } from "@/lib/links";

type Tab = "info" | "dates" | "join";

const SHEET_BG = "var(--night)";
const HEAD_BG = "var(--night-2)";

/**
 * Dark, app-like popup for one destination: a header, three icon tabs
 * (overview · dates calendar · join), and a window switcher when the
 * destination runs more than one trip.
 */
export function DestinationSheet({
  destination, initialClinicId, initialTab = "info", onClose,
}: {
  destination: Destination;
  initialClinicId?: string;
  initialTab?: Tab;
  onClose: () => void;
}) {
  const { lang } = useLang();
  const he = lang === "he";
  const clinics = clinicsOf(destination);
  // Opens on the date that still has room, when one does.
  const [clinicId, setClinicId] = useState(initialClinicId ?? (clinics.find((c) => c.status !== "full") ?? clinics[0])?.id);
  const [tab, setTab] = useState<Tab>(initialTab);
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
            <div className="font-black text-[17px] tracking-[-0.03em]">
              {he ? destination.countryHe : destination.country}
            </div>
            <div className="w-10 h-10 flex items-center justify-center text-[22px]">{destination.flag}</div>
          </div>

          {/* Icon tabs */}
          <div data-tour="sheet-tabs" className="grid grid-cols-3">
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
          <div data-tour="sheet-windows" className="flex gap-2 px-4 pt-3">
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
  const today = useToday();
  const color = statusColor(clinic, today);
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full" style={{ background: `${color}22`, color }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
      {statusText(clinic, today, lang)}
    </span>
  );
}

/**
 * For a trip that is over (or under way): when it was, and the month the next
 * one is expected. A month and not a date, because next year's dates are not set.
 */
function ThenAndNext({ clinic }: { clinic: Clinic }) {
  const { lang } = useLang();
  const he = lang === "he";
  const today = useToday();
  const running = isRunning(clinic, today);
  if (!running && !isPast(clinic, today)) return null;
  return (
    <div className="grid grid-cols-2 gap-2 mb-3">
      <div className="rounded-[20px] px-3.5 py-3" style={{ background: "rgba(255,255,255,0.06)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.08)" }}>
        <div className="label" style={{ color: "rgba(255,255,255,0.55)" }}>
          {running ? (he ? "קורה עכשיו" : "Happening now") : (he ? "כבר היה" : "Already happened")}
        </div>
        <div className="tnum font-black text-[14.5px] leading-snug tracking-[-0.02em] mt-1">{he ? clinic.datesHe : clinic.dates}</div>
      </div>
      <div className="rounded-[20px] px-3.5 py-3" style={{ background: `${clinic.accentColor}26`, boxShadow: `inset 0 0 0 1px ${clinic.accentColor}88` }}>
        <div className="label" style={{ color: "rgba(255,255,255,0.75)" }}>{he ? "הפעם הבאה" : "Next time"}</div>
        <div className="tnum font-black text-[14.5px] leading-snug tracking-[-0.02em] mt-1">{prebookSeason(clinic, lang)}</div>
        <div className="text-[11px] mt-0.5" style={{ color: "rgba(255,255,255,0.62)" }}>{he ? "תאריך מדויק בהמשך" : "Exact date to follow"}</div>
      </div>
    </div>
  );
}

function InfoTab({ clinic, onJoin }: { clinic: Clinic; onJoin: () => void }) {
  const { lang } = useLang();
  const he = lang === "he";
  const prebook = isPrebook(clinic, useToday());
  const WAVES: Record<string, string> = he
    ? { reef: "🪸 ריף", point: "🌀 פוינט", mellow: "🏖️ חוף" }
    : { reef: "🪸 Reef", point: "🌀 Point", mellow: "🏖️ Beach" };
  const LEVELS: Record<string, string> = he
    ? { beginner: "מתחילים", intermediate: "בינוניים", advanced: "מתקדמים" }
    : { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };
  const dest = destinationOf(clinic.id);
  const profile = dest ? profileOf(dest.id) : undefined;

  return (
    <div>
      <ThenAndNext clinic={clinic} />
      <div className="relative overflow-hidden" style={{ height: 180, borderRadius: 22, background: "#111" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={clinic.image} alt={he ? clinic.nameHe : clinic.name} className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.8) 0%, transparent 60%)" }} />
        <div className="absolute inset-x-0 bottom-0 p-4">
          <div className="font-black text-[21px] leading-[1.08] tracking-[-0.035em]">{clinic.flag} {he ? clinic.nameHe : clinic.name}</div>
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

      {!prebook && <PriceCard clinic={clinic} />}

      {/* The wave as Omer teaches it: direction, boards, who it is for */}
      {profile && (
        <div className="mt-4 rounded-[22px] p-4" style={{ background: "rgba(255,255,255,0.05)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.07)" }}>
          <div className="label" style={{ color: "rgba(255,255,255,0.5)" }}>{he ? "הגל" : "The wave"}</div>
          <p className="text-[14px] font-semibold leading-snug mt-1.5">{profile.wave[lang]}</p>

          <div className="label mt-4" style={{ color: "rgba(255,255,255,0.5)" }}>{he ? "גלשנים וכיוון" : "Boards and direction"}</div>
          <div className="flex flex-wrap gap-1.5 mt-2">
            {profile.boards.map((b) => <Chip key={b} accent={clinic.accentColor}>{BOARD_LABEL[b][lang]}</Chip>)}
            <Chip>{directionLabel(profile.directions)[lang]}</Chip>
          </div>
          {profile.boardNote && (
            <p className="text-[12.5px] leading-snug mt-2" style={{ color: "rgba(255,255,255,0.7)" }}>{profile.boardNote[lang]}</p>
          )}

          <div className="label mt-4" style={{ color: "rgba(255,255,255,0.5)" }}>{he ? "למי זה מתאים" : "Who it is for"}</div>
          <p className="text-[13.5px] leading-snug mt-1.5" style={{ color: "rgba(255,255,255,0.82)" }}>{profile.bestFor[lang]}</p>
        </div>
      )}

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
        {prebook
          ? (he ? `הרשמה מוקדמת ל-${prebookYear(clinic)}` : `Pre-book ${prebookYear(clinic)}`)
          : (he ? "אני רוצה להצטרף" : "I want to join")}
      </button>
    </div>
  );
}

/** The money, plainly: the price, what it covers and what it does not. */
function PriceCard({ clinic }: { clinic: Clinic }) {
  const { lang } = useLang();
  const he = lang === "he";
  const facts = factsOf(clinic);
  if (!facts) return null;
  return (
    <div className="mt-4 rounded-[22px] p-4" style={{ background: "rgba(255,255,255,0.05)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.07)" }}>
      <div className="flex items-baseline gap-2 flex-wrap">
        <span className="tnum font-black text-[28px] leading-none tracking-[-0.03em]">{facts.own && (he ? "מ־" : "From ")}<bdi>{usd(facts.usd)}</bdi></span>
        <span className="text-[13.5px] font-bold" style={{ color: "rgba(255,255,255,0.75)" }}>{he ? "לגולש, לא כולל טיסה" : "per surfer, flight not included"}</span>
      </div>
      <div className="label mt-4" style={{ color: "rgba(255,255,255,0.6)" }}>{he ? "כלול במחיר" : "Included"}</div>
      <ul className="mt-2 flex flex-col gap-1.5 list-none">
        {facts.included.map((l) => (
          <li key={l.en} className="flex gap-2 text-[14px] font-medium leading-snug">
            <Check className="size-4 mt-[2px] flex-shrink-0" strokeWidth={3} style={{ color: "#3ddc84" }} />
            {l[lang]}
          </li>
        ))}
      </ul>
      <div className="label mt-4" style={{ color: "rgba(255,255,255,0.6)" }}>{he ? "לא כלול" : "Not included"}</div>
      <p className="mt-1.5 text-[13.5px] leading-relaxed" style={{ color: "rgba(255,255,255,0.78)" }}>
        {facts.notIncluded.map((l) => l[lang]).join(" · ")}
      </p>
      {facts.book && clinic.status !== "full" && <BookLink href={facts.book} own={facts.own} className="mt-4" />}
    </div>
  );
}

/** Straight to the trip's sign-up form, or to the page of Omer's own clinic. */
function BookLink({ href, own, className = "" }: { href: string; own?: boolean; className?: string }) {
  const { lang } = useLang();
  return (
    <a
      href={href}
      {...(own ? {} : { target: "_blank", rel: "noopener noreferrer" })}
      className={`flex items-center justify-center w-full rounded-2xl py-4 font-black text-[15.5px] no-underline ${className}`}
      style={{ background: "var(--coral)", color: "var(--on-coral)" }}
    >
      {own ? (lang === "he" ? "לעמוד של הסדנה" : "See the clinic page") : lang === "he" ? "להזמנת מקום" : "Book your spot"}
    </a>
  );
}

function DatesTab({ clinic }: { clinic: Clinic }) {
  const { lang } = useLang();
  const he = lang === "he";
  const events = EVENTS.filter((e) => e.clinicId === clinic.id && e.start === clinic.start);
  const nights = nightsBetween(clinic.start, clinic.end);
  const holidays = HOLIDAYS.filter((h) => h.kind !== "clinic" && h.date >= clinic.start && h.date <= clinic.end);

  if (clinic.tba) {
    return (
      <div className="rounded-[22px] p-5 text-center" style={{ background: "rgba(255,255,255,0.05)", boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.07)" }}>
        <span className="inline-block w-3 h-3 rounded-full" style={{ background: clinic.accentColor, boxShadow: `0 0 12px ${clinic.accentColor}` }} />
        <div className="font-black text-[18px] tracking-[-0.03em] mt-3">{he ? clinic.datesHe : clinic.dates}</div>
        <p className="text-[13px] leading-relaxed mt-2" style={{ color: "rgba(255,255,255,0.65)" }}>
          {he
            ? "התאריכים המדויקים עוד לא נסגרו. אפשר כבר להירשם מראש בלשונית ההצטרפות."
            : "The exact dates are not final yet. You can already pre-book in the Join tab."}
        </p>
      </div>
    );
  }

  return (
    <div>
      <ThenAndNext clinic={clinic} />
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
  const today = useToday();
  const prebook = isPrebook(clinic, today);
  const running = isRunning(clinic, today);
  const full = clinic.status === "full";
  const [group, setGroup] = useState<GroupKind>("regular");
  const place = destinationOf(clinic.id)?.countryHe ?? clinic.nameHe;
  const facts = factsOf(clinic);
  const book = full ? undefined : facts?.book;

  if (prebook) {
    const g = GROUPS.find((x) => x.id === group)!;
    const msg = `שלום עומר, אני רוצה להירשם מראש לסדנה ב${place}, ${prebookSeason(clinic, "he")}. קבוצה: ${g.he} (${g.sizeHe}) 🌊`;
    return (
      <div className="pt-1">
        <div className="label" style={{ color: clinic.accentColor, filter: "brightness(1.45)" }}>
          {he ? "הרשמה מוקדמת" : "Pre-booking"}
        </div>
        <div className="font-black text-[24px] leading-[1.08] tracking-[-0.04em] mt-1.5">
          {clinic.flag} {he ? place : (destinationOf(clinic.id)?.country ?? clinic.name)} · {prebookSeason(clinic, lang)}
        </div>
        <p className="text-[13.5px] leading-relaxed mt-2" style={{ color: "rgba(255,255,255,0.75)" }}>
          {clinic.tba
            ? he ? "התאריכים המדויקים עוד לא נסגרו. נרשמים מראש ושומרים מקום. באיזו קבוצה?" : "The exact dates are not final yet. Pre-book and hold your place. Which group?"
            : he
              ? `הסדנה של ${clinic.datesHe} ${running ? "כבר יצאה לדרך" : "כבר הייתה"}. הבאה: ${prebookSeason(clinic, "he")}, תאריך מדויק בהמשך. נרשמים מראש ושומרים מקום. באיזו קבוצה?`
              : `The ${clinic.dates} clinic ${running ? "is under way" : "has already happened"}. Next: ${prebookSeason(clinic, "en")}, exact date to follow. Pre-book and hold your place. Which group?`}
        </p>

        <div role="radiogroup" aria-label={he ? "סוג קבוצה" : "Group type"} className="grid grid-cols-2 gap-2.5 mt-4">
          {GROUPS.map((x) => {
            const on = group === x.id;
            return (
              <button
                key={x.id}
                role="radio"
                aria-checked={on}
                onClick={() => setGroup(x.id)}
                className="relative rounded-[22px] px-3.5 pt-3.5 pb-4 text-start border-0 cursor-pointer"
                style={{
                  background: on ? `${clinic.accentColor}33` : "rgba(255,255,255,0.06)",
                  boxShadow: on ? `inset 0 0 0 1.5px ${clinic.accentColor}` : "inset 0 0 0 1px rgba(255,255,255,0.08)",
                  color: "#fff",
                  transition: "background 0.18s, box-shadow 0.18s",
                }}
              >
                <span
                  className="absolute top-3 end-3 w-5 h-5 rounded-full flex items-center justify-center"
                  style={{ background: on ? "#fff" : "transparent", boxShadow: on ? "none" : "inset 0 0 0 1.5px rgba(255,255,255,0.3)", color: "#111" }}
                >
                  {on && <Check className="size-3" strokeWidth={3.5} />}
                </span>
                <span className="block text-[16px] font-black tracking-[-0.03em] leading-tight pe-6">{he ? x.he : x.en}</span>
                <span className="tnum block text-[12.5px] font-semibold mt-1" style={{ color: "rgba(255,255,255,0.68)" }}>{he ? x.sizeHe : x.sizeEn}</span>
              </button>
            );
          })}
        </div>

        <a
          href={wa(msg)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex items-center justify-center gap-2 w-full rounded-2xl py-4 font-black text-[15px] no-underline"
          style={{ background: clinic.gradient, color: "#fff" }}
        >
          <MessageCircle className="size-5" />
          {he ? "שריינו לי מקום" : "Hold my place"}
        </a>
        <p className="text-[12px] text-center leading-snug mt-2.5" style={{ color: "rgba(255,255,255,0.5)" }}>
          {he ? "נפתח וואטסאפ עם הודעה מוכנה לעומר, רק לשלוח." : "Opens WhatsApp with a message to Omer ready to send."}
        </p>
        <RemoteLine />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center pt-2">
      <div className="relative w-24 h-24 rounded-full overflow-hidden" style={{ boxShadow: `0 0 0 3px ${clinic.accentColor}, 0 10px 30px ${clinic.accentColor}55` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={clinic.image} alt="" className="w-full h-full object-cover" />
      </div>
      <div className="font-black text-[18px] tracking-[-0.03em] mt-4">{clinic.flag} {he ? clinic.nameHe : clinic.name}</div>
      <div className="text-[13px] mt-1" style={{ color: "rgba(255,255,255,0.6)" }}>{he ? clinic.datesHe : clinic.dates}</div>
      <div className="mt-3"><StatusChip clinic={clinic} /></div>
      <p className="text-[13.5px] leading-relaxed mt-4 max-w-[300px]" style={{ color: "rgba(255,255,255,0.75)" }}>
        {full
          ? he ? "הסדנה מלאה כרגע. כתבו לי ותיכנסו לרשימת ההמתנה, מקומות מתפנים." : "This clinic is full right now. Message me to join the waitlist, spots do open up."
          : facts?.own
            ? he ? "זו הסדנה שלי. כל הפרטים והמחירים בעמוד שלה, וההרשמה בהודעה אליי." : "This is my own clinic. Its page has every detail and price, and you sign up by messaging me."
          : book
            ? he ? "ההרשמה נפתחת באתר של Ocean Monkeys, השותפים שלי לסדנה. יש שאלה לפני? כתבו לי." : "Sign-up opens on the site of Ocean Monkeys, my partners for this clinic. A question first? Message me."
          : he ? "ההרשמה דרך וואטסאפ. ההודעה כבר כתובה, רק לשלוח." : "Sign-up is on WhatsApp. The message is already written, just send it."}
      </p>
      {facts && !full && <div className="tnum mt-3 text-[15px] font-black">{facts.own && (he ? "מ־" : "From ")}<bdi>{usd(facts.usd)}</bdi> <span className="font-bold" style={{ color: "rgba(255,255,255,0.7)" }}>{he ? "לגולש, לא כולל טיסה" : "per surfer, flight not included"}</span></div>}
      {book && <BookLink href={book} own={facts?.own} className="mt-5" />}
      <a
        href={wa(clinic.waMsg)}
        target="_blank"
        rel="noopener noreferrer"
        className={`${book ? "mt-2.5" : "mt-5"} flex items-center justify-center gap-2 w-full rounded-2xl py-4 font-black text-[15px] no-underline`}
        style={{ background: clinic.gradient, color: "#fff" }}
      >
        <MessageCircle className="size-5" />
        {full ? (he ? "הצטרפות לרשימת המתנה" : "Join the waitlist") : (he ? "שאלה לעומר בוואטסאפ" : "Ask Omer on WhatsApp")}
      </a>
      <RemoteLine />
    </div>
  );
}

/** For someone this trip does not suit right now: the other way to start. */
function RemoteLine() {
  const { lang } = useLang();
  const he = lang === "he";
  return (
    <p className="w-full mt-4 pt-1.5 text-center text-[13.5px] leading-snug" style={{ color: "rgba(255,255,255,0.65)", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
      {he ? "לא מתאים לך כרגע? " : "Not the right time? "}
      <a href={REMOTE_COACHING_URL} data-track="digital" className="inline-block py-3 font-bold underline underline-offset-4" style={{ color: "#fff" }}>
        {he ? "אפשר להתחיל בליווי גלישה מרחוק" : "You can start with remote surf coaching"}
      </a>
    </p>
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
