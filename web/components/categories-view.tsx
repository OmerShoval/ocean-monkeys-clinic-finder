"use client";

import { motion, AnimatePresence } from "motion/react";
import { useCallback, useState } from "react";
import { CLINICS, DESTINATIONS, byUpcoming, destinationOf, isPast, isRunning, prebookSeason, statusColor, statusText, type Clinic, type Level, type WaveType } from "@/lib/clinics";
import { BOARD_LABEL, directionLabel, profileOf, type Board, type Direction } from "@/lib/locations";
import { useLang } from "@/lib/lang-context";
import { useToday } from "@/lib/today";
import { CoverflowCarousel } from "@/components/ui/coverflow-carousel";
import { DestinationSheet } from "@/components/destination-sheet";

type CatId =
  | "all" | "longboard" | "midlength" | "shortboard" | "right" | "left"
  | "beginner" | "intermediate" | "advanced" | "reef" | "point" | "mellow";
interface Cat { id: CatId; labelHe: string; labelEn: string; emoji: string; filter: (c: Clinic) => boolean }

/** What Omer says about the place a trip goes to (boards, wave direction). */
const profileFor = (c: Clinic) => profileOf(destinationOf(c.id)?.id ?? "");
const rides = (b: Board) => (c: Clinic) => !!profileFor(c)?.boards.includes(b);
const breaks = (d: Direction) => (c: Clinic) => !!profileFor(c)?.directions.includes(d);

const CATS: Cat[] = [
  { id: "all",          labelHe: "הכל",         labelEn: "All",          emoji: "🌍", filter: () => true },
  { id: "longboard",    labelHe: "לונגבורד",    labelEn: "Longboard",    emoji: "🏄", filter: rides("longboard") },
  { id: "midlength",    labelHe: "מיד-לנגת׳",   labelEn: "Mid-length",   emoji: "🌊", filter: rides("midlength") },
  { id: "shortboard",   labelHe: "שורטבורד",    labelEn: "Shortboard",   emoji: "⚡", filter: rides("shortboard") },
  { id: "right",        labelHe: "גלים ימניים",  labelEn: "Rights",       emoji: "➡️", filter: breaks("right") },
  { id: "left",         labelHe: "גלים שמאליים", labelEn: "Lefts",        emoji: "⬅️", filter: breaks("left") },
  { id: "beginner",     labelHe: "מתחילים",     labelEn: "Beginner",     emoji: "🐣", filter: c => c.levels.includes("beginner"    as Level) },
  { id: "intermediate", labelHe: "בינוני",      labelEn: "Intermediate", emoji: "🌀", filter: c => c.levels.includes("intermediate" as Level) },
  { id: "advanced",     labelHe: "מתקדמים",    labelEn: "Advanced",     emoji: "🔥", filter: c => c.levels.includes("advanced"     as Level) },
  { id: "reef",         labelHe: "גלי ריף",    labelEn: "Reef breaks",  emoji: "💎", filter: c => c.waves.includes("reef"  as WaveType) },
  { id: "point",        labelHe: "פוינטברייק", labelEn: "Pointbreak",   emoji: "➰", filter: c => c.waves.includes("point" as WaveType) },
  { id: "mellow",       labelHe: "מתון",        labelEn: "Mellow",       emoji: "😌", filter: c => c.waves.includes("mellow" as WaveType) },
];

const LEVELS_HE: Record<Level, string> = { beginner: "מתחילים", intermediate: "בינוניים", advanced: "מתקדמים" };
const LEVELS_EN: Record<Level, string> = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };

export function CategoriesView() {
  const { lang } = useLang();
  const he = lang === "he";
  const [active, setActive] = useState<CatId>("all");
  const [index, setIndex] = useState(0);
  const [openClinic, setOpenClinic] = useState<Clinic | null>(null);

  const today = useToday();
  const cat = CATS.find(c => c.id === active)!;
  // Trips with room come first, then the rest by date.
  const visible = CLINICS.filter(cat.filter).sort(byUpcoming(today));
  const current = visible[Math.min(index, visible.length - 1)];

  const slides = visible.map((c) => ({
    src: c.image,
    alt: he ? c.nameHe : c.name,
  }));

  const onSelect = useCallback((i: number) => setIndex(i), []);
  const openAt = (i: number) => setOpenClinic(visible[i] ?? null);
  const openDest = openClinic ? destinationOf(openClinic.id) : undefined;

  const profile = current ? profileFor(current) : undefined;

  return (
    <div className="h-full flex flex-col overflow-hidden" style={{ background: "var(--canvas)" }}>

      <div className="px-5 pb-3 flex-shrink-0" style={{ paddingTop: "max(56px, calc(var(--sat) + 44px))", direction: he ? "rtl" : "ltr" }}>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
          <h1 className="font-black text-[38px] leading-[1.02] tracking-[-0.04em]" style={{ color: "var(--ink)" }}>
            {he ? "יעדים" : "Destinations"}
          </h1>
          <p className="tnum text-sm font-medium mt-1" style={{ color: "var(--ink-muted)" }}>
            {CLINICS.length} {he ? `טיולים · ${DESTINATIONS.length} יעדים · 2026–2027` : `trips · ${DESTINATIONS.length} destinations · 2026–2027`}
          </p>
        </motion.div>
      </div>

      <div data-tour="filters" className="scroll-x flex-shrink-0 pb-1" style={{ direction: he ? "rtl" : "ltr" }}>
        <div className="flex gap-2 px-5" style={{ width: "max-content" }}>
          {CATS.map((c, i) => {
            const on = active === c.id;
            return (
              <motion.button
                key={c.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                whileTap={{ scale: 0.93 }}
                onClick={() => { setActive(c.id); setIndex(0); }}
                className="flex items-center gap-2 rounded-full px-5 h-10 text-sm font-bold flex-shrink-0 border-0 cursor-pointer"
                style={{ background: on ? "var(--ink)" : "var(--surface)", color: on ? "var(--canvas)" : "var(--ink-2)", border: `1px solid ${on ? "transparent" : "var(--line)"}` }}
              >
                <span>{c.emoji}</span>
                <span>{he ? c.labelHe : c.labelEn}</span>
                <span className="tnum text-[11px] px-2 py-0.5 rounded-full" style={{ background: on ? "rgba(255,255,255,0.18)" : "var(--canvas-soft)", color: on ? "#fff" : "var(--ink-muted)" }}>
                  {CLINICS.filter(c.filter).length}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="scroll-y flex-1 min-h-0" style={{ paddingBottom: "var(--nav-pad)" }}>
        {visible.length === 0 ? (
          <div className="text-center py-16 text-sm" style={{ color: "var(--ink-muted)" }}>
            {he ? "אין טיולים מתאימים" : "No matching trips"}
          </div>
        ) : (
          <>
            {/* The carousel paints in LTR space; RTL would mirror its maths. */}
            <div dir="ltr" data-tour="carousel">
              <CoverflowCarousel
                key={active}
                slides={slides}
                cardWidth="clamp(160px, min(56vw, 23vh), 290px)"
                label={he ? "יעדים" : "Destinations"}
                onSelect={onSelect}
                onCardClick={openAt}
                cardClassName="rounded-3xl"
              />
            </div>

            {current && (
              <AnimatePresence mode="wait">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="px-6 flex flex-col items-center text-center"
                  style={{ direction: he ? "rtl" : "ltr" }}
                >
                  <div className="text-[22px] font-black leading-[1.1] tracking-[-0.035em]" style={{ color: "var(--ink)" }}>
                    {current.flag} {he ? current.nameHe : current.name}
                  </div>
                  <div className="text-[13px] mt-1" style={{ color: "var(--ink-muted)" }}>
                    📍 {he ? current.locHe : current.loc}
                  </div>
                  <div className="mt-2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-extrabold" style={{ background: "var(--ink)", color: "var(--canvas)" }}>
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: statusColor(current, today) }} />
                    {statusText(current, today, lang)}
                  </div>

                  <dl className="mt-3 w-full max-w-[300px] text-[12.5px]">
                    {[
                      [he ? "תאריכים" : "Dates", he ? current.datesHe : current.dates],
                      ...(isPast(current, today) || isRunning(current, today)
                        ? [[he ? "הפעם הבאה" : "Next time", prebookSeason(current, lang)]]
                        : []),
                      [he ? "רמה" : "Level", current.levels.map(l => (he ? LEVELS_HE : LEVELS_EN)[l]).join(" · ")],
                      ...(profile ? [
                        [he ? "גלשנים" : "Boards", profile.boards.map(b => BOARD_LABEL[b][lang]).join(" · ")],
                        [he ? "כיוון הגל" : "Direction", directionLabel(profile.directions)[lang]],
                      ] : []),
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-4 py-[5px]" style={{ borderBottom: "1px solid var(--line-soft)" }}>
                        <dt style={{ color: "var(--ink-muted)" }}>{k}</dt>
                        <dd className="font-bold text-end" style={{ color: "var(--ink)" }}>{v}</dd>
                      </div>
                    ))}
                  </dl>

                  {/* Sticks just above the nav, so the way in is never hidden on a short phone. */}
                  <div
                    className="sticky z-10 w-full flex justify-center pt-4 pb-1"
                    style={{ bottom: 0, background: "linear-gradient(to top, var(--canvas) 72%, transparent)" }}
                  >
                    <motion.button
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setOpenClinic(current)}
                      data-tour="trip-details"
                      className="w-full max-w-[300px] rounded-2xl py-3.5 font-black text-[14px] border-0 cursor-pointer"
                      style={{ background: current.gradient, color: "#fff", boxShadow: `0 10px 26px ${current.accentColor}55` }}
                    >
                      {he ? "לפרטי הטיול" : "Trip details"}
                    </motion.button>
                  </div>
                  <div className="text-[11px] mt-2" style={{ color: "var(--ink-muted)" }}>
                    {he ? "החלק כדי לדפדף בין היעדים" : "Swipe to browse destinations"}
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </>
        )}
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
