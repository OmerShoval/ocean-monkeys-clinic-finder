"use client";

import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { CLINICS, wa, type Clinic } from "@/lib/clinics";
import { useLang } from "@/lib/lang-context";
import { GlobeStickers } from "@/components/ui/cobe-globe-stickers";

const CLINIC_MARKERS = [
  { id: "mentawai",    location: [-1.50,   99.80] as [number, number], sticker: "🌊" },
  { id: "phil1",      location: [ 9.85,  126.05] as [number, number], sticker: "🌴" },
  { id: "phil2",      location: [ 9.40,  125.80] as [number, number], sticker: "🐚" },
  { id: "elsalvador", location: [13.70,  -89.20] as [number, number], sticker: "🤙" },
  { id: "mexico",     location: [17.70, -101.50] as [number, number], sticker: "🐋" },
  { id: "srilanka1",  location: [ 5.97,   80.36] as [number, number], sticker: "🦁" },
];

type CardState = "mini" | "expanded";

/* ── Floating Card ── */
function FloatingCard({
  clinic,
  cardState,
  onExpand,
  onCollapse,
  onClose,
}: {
  clinic: Clinic;
  cardState: CardState;
  onExpand: () => void;
  onCollapse: () => void;
  onClose: () => void;
}) {
  const { lang } = useLang();

  const S_LABEL: Record<string, string> = lang === "he"
    ? { open: "מקומות פנויים", full: "רשימת המתנה", soon: "בקרוב" }
    : { open: "Spots open", full: "Waitlist", soon: "Coming soon" };
  const S_BG: Record<string, string> = {
    open: "var(--open-bg)", full: "var(--full-bg)", soon: "var(--soon-bg)",
  };
  const S_FG: Record<string, string> = {
    open: "var(--open-fg)", full: "var(--full-fg)", soon: "var(--soon-fg)",
  };

  const WAVE_LABELS: Record<string, string> = lang === "he"
    ? { reef: "🪸 ריף", point: "🌀 פוינט", mellow: "🏖️ חוף" }
    : { reef: "🪸 Reef", point: "🌀 Point", mellow: "🏖️ Beach" };
  const LEVEL_LABELS: Record<string, string> = lang === "he"
    ? { beginner: "🟢 מתחיל", intermediate: "🟡 בינוני", advanced: "🔴 מתקדם" }
    : { beginner: "🟢 Beginner", intermediate: "🟡 Intermediate", advanced: "🔴 Advanced" };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 60, scale: 0.92 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 48, scale: 0.94 }}
      transition={{ type: "spring", stiffness: 460, damping: 36 }}
      onClick={cardState === "mini" ? onExpand : onCollapse}
      className="fixed z-40 overflow-hidden"
      style={{
        left: 0,
        right: 0,
        margin: "0 auto",
        bottom: "calc(var(--nav-pad) + 8px)",
        width: "min(360px, calc(100vw - 32px))",
        borderRadius: 24,
        background: "rgba(255,255,255,0.97)",
        backdropFilter: "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        boxShadow: "0 12px 48px rgba(0,0,0,0.22), 0 2px 8px rgba(0,0,0,0.10)",
        cursor: "pointer",
        direction: lang === "he" ? "rtl" : "ltr",
      }}
    >
      {/* ── Mini state ── */}
      {cardState === "mini" && (
        <motion.div
          key="mini"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="flex items-center gap-3 px-4 py-3.5"
        >
          {/* Small thumbnail */}
          <div
            className="flex-shrink-0 overflow-hidden"
            style={{ width: 52, height: 52, borderRadius: 14, background: "#111" }}
          >
            <img
              src={clinic.image}
              alt=""
              className="w-full h-full object-cover"
            />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="font-black text-[15px] leading-tight truncate" style={{ color: "#0a0a09" }}>
              {clinic.flag} {lang === "he" ? clinic.nameHe : clinic.name}
            </div>
            <div className="text-[12px] mt-0.5 truncate" style={{ color: "#888" }}>
              📅 {lang === "he" ? clinic.datesHe : clinic.dates}
            </div>
          </div>

          {/* Status + expand hint */}
          <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
            <span
              className="text-[10px] font-bold px-2 py-1 rounded-full"
              style={{ background: S_BG[clinic.status], color: S_FG[clinic.status] }}
            >
              {S_LABEL[clinic.status]}
            </span>
            <span className="text-[10px] font-medium" style={{ color: "#aaa" }}>
              {lang === "he" ? "פתח ←" : "tap →"}
            </span>
          </div>
        </motion.div>
      )}

      {/* ── Expanded state ── */}
      {cardState === "expanded" && (
        <motion.div
          key="expanded"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          {/* Hero image */}
          <div className="relative overflow-hidden" style={{ height: 190, borderRadius: "24px 24px 0 0" }}>
            <motion.img
              src={clinic.image}
              alt={lang === "he" ? clinic.nameHe : clinic.name}
              className="absolute inset-0 w-full h-full object-cover"
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            />
            {/* Gradient */}
            <div
              className="absolute inset-0"
              style={{
                background: "linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.15) 55%, transparent 100%)",
              }}
            />

            {/* Close / collapse button */}
            <button
              onClick={(e) => { e.stopPropagation(); onClose(); }}
              className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm border-0"
              style={{ background: "rgba(0,0,0,0.38)", backdropFilter: "blur(8px)" }}
            >
              ✕
            </button>

            {/* Name + location overlay */}
            <div className="absolute inset-x-0 bottom-0 p-4">
              <div
                className="text-white font-black text-lg leading-tight"
                style={{ fontFamily: "var(--font-heebo)", textShadow: "0 1px 6px rgba(0,0,0,0.5)" }}
              >
                {clinic.flag} {lang === "he" ? clinic.nameHe : clinic.name}
              </div>
              <div className="text-white/70 text-[12px] mt-0.5">
                📍 {lang === "he" ? clinic.locHe : clinic.loc}
              </div>
            </div>
          </div>

          {/* Info body */}
          <div className="px-4 pt-3 pb-4" onClick={(e) => e.stopPropagation()}>
            {/* Chips row */}
            <div className="flex flex-wrap gap-1.5 mb-3">
              <span
                className="text-[11px] font-bold px-2.5 py-1 rounded-full"
                style={{ background: S_BG[clinic.status], color: S_FG[clinic.status] }}
              >
                {S_LABEL[clinic.status]}
              </span>
              <span
                className="text-[11px] px-2.5 py-1 rounded-full font-medium"
                style={{ background: "var(--canvas-soft)", color: "var(--ink-2)" }}
              >
                📅 {lang === "he" ? clinic.datesHe : clinic.dates}
              </span>
              {clinic.waves.slice(0, 2).map((w) => (
                <span
                  key={w}
                  className="text-[11px] px-2.5 py-1 rounded-full font-medium"
                  style={{ background: "var(--canvas-soft)", color: "var(--ink-2)" }}
                >
                  {WAVE_LABELS[w]}
                </span>
              ))}
              {clinic.levels.slice(0, 1).map((l) => (
                <span
                  key={l}
                  className="text-[11px] px-2.5 py-1 rounded-full font-medium"
                  style={{ background: "var(--canvas-soft)", color: "var(--ink-2)" }}
                >
                  {LEVEL_LABELS[l]}
                </span>
              ))}
            </div>

            {/* Short description */}
            <p
              className="text-[13px] leading-relaxed mb-3 line-clamp-2"
              style={{ color: "var(--ink-2)" }}
            >
              {lang === "he" ? clinic.descHe : clinic.desc}
            </p>

            {/* CTA */}
            <a
              href={wa(clinic.waMsg)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full rounded-2xl py-3 text-white font-black text-[13px] no-underline"
              style={{ background: clinic.gradient }}
            >
              💬{" "}
              {clinic.status === "full"
                ? lang === "he" ? "הצטרפות לרשימת המתנה" : "Join Waitlist"
                : lang === "he" ? "שלח הודעה לעומר" : "Message Omer"}
            </a>

            {/* Collapse hint */}
            <div className="text-center mt-2 text-[10px]" style={{ color: "#bbb" }}>
              {lang === "he" ? "לחץ על הכרטיס או הזז את הגלובוס כדי למזער" : "tap card or spin globe to minimize"}
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

/* ── Stage view ── */
export function StageView() {
  const { lang } = useLang();
  const [selected, setSelected] = useState<Clinic | null>(null);
  const [cardState, setCardState] = useState<CardState>("mini");

  const handleMarkerClick = (id: string) => {
    const clinic = CLINICS.find((c) => c.id === id);
    if (clinic) {
      setSelected(clinic);
      setCardState("mini");
    }
  };

  const handleClose = () => {
    setSelected(null);
    setCardState("mini");
  };

  const handleGlobeDrag = () => {
    if (selected) {
      if (cardState === "expanded") {
        setCardState("mini");
      } else {
        setSelected(null);
      }
    }
  };

  return (
    <div
      className="relative h-full flex flex-col items-center overflow-hidden"
      style={{ background: "var(--canvas)" }}
    >
      {/* Centered H1 */}
      <div
        className="z-20 text-center px-4 pointer-events-none w-full"
        style={{ paddingTop: "max(52px, calc(var(--sat) + 40px))" }}
      >
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          <div
            className="font-black leading-none"
            style={{
              fontSize: "clamp(44px, 13vw, 68px)",
              letterSpacing: "-0.03em",
              color: "var(--ink)",
              fontFamily: "var(--font-heebo)",
            }}
          >
            {lang === "he" ? "בחר את" : "Choose"}
          </div>
          <div
            className="font-black leading-none"
            style={{
              fontSize: "clamp(44px, 13vw, 68px)",
              letterSpacing: "-0.03em",
              fontFamily: "var(--font-heebo)",
              WebkitTextStroke: "2.5px var(--ink)",
              color: "transparent",
            }}
          >
            {lang === "he" ? "הגל שלך" : "Your Wave"}
          </div>
          <div
            className="mt-2 text-[12px] font-medium tracking-wide"
            style={{ color: "var(--ink-muted)" }}
          >
            {lang === "he"
              ? "סובב את הגלובוס • לחץ על יעד"
              : "Spin the globe • tap a destination"}
          </div>
        </motion.div>
      </div>

      {/* Globe area */}
      <div className="flex-1 flex items-center justify-center w-full relative">
        {/* Atmospheric glow behind globe */}
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            width: "min(85vw, 460px)",
            height: "min(85vw, 460px)",
            background:
              "radial-gradient(circle, rgba(40,90,255,0.14) 0%, rgba(20,50,200,0.06) 50%, transparent 75%)",
            filter: "blur(32px)",
          }}
        />

        <motion.div
          className="relative"
          style={{ width: "min(85vw, 460px)" }}
          initial={{ opacity: 0, scale: 0.82 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <GlobeStickers
            markers={CLINIC_MARKERS}
            onMarkerClick={handleMarkerClick}
            speed={0.004}
            frozen={!!selected}
            onDragStart={handleGlobeDrag}
          />
        </motion.div>
      </div>

      {/* Fade-out gradient at bottom so nav doesn't clash */}
      <div
        className="absolute inset-x-0 bottom-0 z-10 pointer-events-none"
        style={{
          height: 110,
          background: "linear-gradient(to top, var(--canvas) 0%, transparent 100%)",
        }}
      />

      {/* Pulse hint */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 0] }}
        transition={{ duration: 2.6, delay: 2.8, repeat: 2 }}
        className="absolute inset-x-0 z-20 text-center text-xs pointer-events-none"
        style={{
          bottom: "calc(var(--nav-pad) + 10px)",
          color: "var(--ink-muted)",
        }}
      >
        {lang === "he" ? "👆 לחץ על הסמל לפרטי הטיול" : "👆 Tap a marker to explore the trip"}
      </motion.div>

      {/* Floating card */}
      <AnimatePresence>
        {selected && (
          <FloatingCard
            key="card"
            clinic={selected}
            cardState={cardState}
            onExpand={() => setCardState("expanded")}
            onCollapse={() => setCardState("mini")}
            onClose={handleClose}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
