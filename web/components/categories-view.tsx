"use client";

import { motion, AnimatePresence } from "motion/react";
import { useCallback, useState } from "react";
import { CLINICS, DESTINATIONS, destinationOf, type Clinic, type Level, type WaveType } from "@/lib/clinics";
import { useLang } from "@/lib/lang-context";
import { CoverflowCarousel } from "@/components/ui/coverflow-carousel";
import { DestinationSheet } from "@/components/destination-sheet";

type CatId = "all" | "beginner" | "intermediate" | "advanced" | "reef" | "point" | "mellow" | "longboard";
interface Cat { id: CatId; labelHe: string; labelEn: string; emoji: string; filter: (c: Clinic) => boolean }

const CATS: Cat[] = [
  { id: "all",          labelHe: "הכל",        labelEn: "All",          emoji: "🌍", filter: () => true },
  { id: "beginner",     labelHe: "מתחילים",     labelEn: "Beginner",     emoji: "🐣", filter: c => c.levels.includes("beginner"    as Level) },
  { id: "intermediate", labelHe: "בינוני",      labelEn: "Intermediate", emoji: "🌀", filter: c => c.levels.includes("intermediate" as Level) },
  { id: "advanced",     labelHe: "מתקדמים",    labelEn: "Advanced",     emoji: "🔥", filter: c => c.levels.includes("advanced"     as Level) },
  { id: "reef",         labelHe: "גלי ריף",    labelEn: "Reef breaks",  emoji: "💎", filter: c => c.waves.includes("reef"  as WaveType) },
  { id: "point",        labelHe: "פוינטברייק", labelEn: "Pointbreak",   emoji: "➰", filter: c => c.waves.includes("point" as WaveType) },
  { id: "mellow",       labelHe: "מתון",        labelEn: "Mellow",       emoji: "😌", filter: c => c.waves.includes("mellow" as WaveType) },
  { id: "longboard",    labelHe: "לונגבורד",   labelEn: "Longboard",    emoji: "🏄", filter: c => c.boards.includes("longboard") },
];

const LEVELS_HE: Record<Level, string> = { beginner: "מתחילים", intermediate: "בינוניים", advanced: "מתקדמים" };
const LEVELS_EN: Record<Level, string> = { beginner: "Beginner", intermediate: "Intermediate", advanced: "Advanced" };

export function CategoriesView() {
  const { lang } = useLang();
  const he = lang === "he";
  const [active, setActive] = useState<CatId>("all");
  const [index, setIndex] = useState(0);
  const [openClinic, setOpenClinic] = useState<Clinic | null>(null);

  const cat = CATS.find(c => c.id === active)!;
  const visible = CLINICS.filter(cat.filter);
  const current = visible[Math.min(index, visible.length - 1)];

  const slides = visible.map((c) => ({
    src: c.image,
    alt: he ? c.nameHe : c.name,
  }));

  const onSelect = useCallback((i: number) => setIndex(i), []);
  const openAt = (i: number) => setOpenClinic(visible[i] ?? null);
  const openDest = openClinic ? destinationOf(openClinic.id) : undefined;

  const S_LBL = he
    ? { open: "מקומות פנויים", full: "מלא · רשימת המתנה", soon: "בקרוב" }
    : { open: "Spots open", full: "Full · Waitlist", soon: "Coming soon" };

  return (
    <div className="h-full flex flex-col overflow-hidden" style={{ background: "var(--canvas)" }}>

      <div className="px-5 pb-3 flex-shrink-0" style={{ paddingTop: "max(56px, calc(var(--sat) + 44px))", direction: he ? "rtl" : "ltr" }}>
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
          <h1 className="font-black text-[38px] leading-tight" style={{ color: "var(--ink)", fontFamily: "var(--font-heebo)", letterSpacing: "-0.025em" }}>
            {he ? "יעדים" : "Destinations"}
          </h1>
          <p className="text-sm mt-0.5" style={{ color: "var(--ink-muted)" }}>
            {CLINICS.length} {he ? `טיולים · ${DESTINATIONS.length} יעדים · 2026–2027` : `trips · ${DESTINATIONS.length} destinations · 2026–2027`}
          </p>
        </motion.div>
      </div>

      <div className="scroll-x flex-shrink-0 pb-1" style={{ direction: he ? "rtl" : "ltr" }}>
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
                <span className="text-[11px] px-2 py-0.5 rounded-full" style={{ background: on ? "rgba(255,255,255,0.18)" : "var(--canvas-soft)", color: on ? "#fff" : "var(--ink-muted)" }}>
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
            <div dir="ltr">
              <CoverflowCarousel
                key={active}
                slides={slides}
                cardWidth="clamp(180px, 56vw, 290px)"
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
                  <div className="text-[20px] font-black tracking-tight" style={{ color: "var(--ink)" }}>
                    {current.flag} {he ? current.nameHe : current.name}
                  </div>
                  <div className="text-[13px] mt-1" style={{ color: "var(--ink-muted)" }}>
                    📍 {he ? current.locHe : current.loc}
                  </div>

                  <dl className="mt-5 w-full max-w-[280px] text-[12.5px]">
                    {[
                      [he ? "תאריכים" : "Dates", he ? current.datesHe : current.dates],
                      [he ? "רמה" : "Level", current.levels.map(l => (he ? LEVELS_HE : LEVELS_EN)[l]).join(" · ")],
                      [he ? "סטטוס" : "Status", S_LBL[current.status]],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-4 py-[6px]" style={{ borderBottom: "1px solid var(--line-soft)" }}>
                        <dt style={{ color: "var(--ink-muted)" }}>{k}</dt>
                        <dd className="font-bold" style={{ color: "var(--ink)" }}>{v}</dd>
                      </div>
                    ))}
                  </dl>

                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setOpenClinic(current)}
                    className="mt-5 w-full max-w-[280px] rounded-2xl py-3.5 font-black text-[14px] border-0 cursor-pointer"
                    style={{ background: current.gradient, color: "#fff", boxShadow: `0 10px 26px ${current.accentColor}55` }}
                  >
                    {he ? "לפרטי הטיול" : "Trip details"}
                  </motion.button>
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
