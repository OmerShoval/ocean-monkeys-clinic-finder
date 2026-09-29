"use client";

import { motion, AnimatePresence } from "motion/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { DESTINATIONS, clinicsOf, type Destination } from "@/lib/clinics";
import { useLang } from "@/lib/lang-context";
import { GlobeStickers } from "@/components/ui/cobe-globe-stickers";
import { DestinationSheet } from "@/components/destination-sheet";

/* ── Stage view ── */
export function StageView() {
  const { lang } = useLang();
  const he = lang === "he";
  /** Destination the globe is turned to (chip or sticker). */
  const [focusId, setFocusId] = useState<string | null>(null);
  /** Destination whose popup is open. */
  const [openId, setOpenId] = useState<string | null>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (openTimer.current) clearTimeout(openTimer.current); }, []);

  const markers = useMemo(
    () => DESTINATIONS.map((d) => ({
      id: d.id,
      location: d.location,
      sticker: d.flag,
      label: he ? d.countryHe : d.country,
    })),
    [he],
  );

  const open: Destination | undefined = DESTINATIONS.find((d) => d.id === openId);

  const handleMarkerClick = (id: string) => {
    setFocusId(id);
    setOpenId(id);
  };

  // A chip turns the globe first, then opens the popup once it has landed.
  const handleChip = (id: string) => {
    if (openTimer.current) clearTimeout(openTimer.current);
    setFocusId(id);
    openTimer.current = setTimeout(() => setOpenId(id), 700);
  };

  const handleClose = () => setOpenId(null);

  const handleGlobeDrag = () => {
    if (openTimer.current) clearTimeout(openTimer.current);
    setFocusId(null);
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
            {he ? "בחר את" : "Choose"}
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
            {he ? "הגל שלך" : "Your Wave"}
          </div>
          <div
            className="mt-2 text-[12px] font-medium tracking-wide"
            style={{ color: "var(--ink-muted)" }}
          >
            {he ? "סובב את הגלובוס • לחץ על דגל" : "Spin the globe • tap a flag"}
          </div>
        </motion.div>
      </div>

      {/* Globe area */}
      <div className="flex-1 min-h-0 flex items-center justify-center w-full relative">
        {/* Atmospheric glow behind globe */}
        <div
          className="absolute rounded-full pointer-events-none"
          style={{
            width: "min(80vw, 440px, 50vh)",
            height: "min(80vw, 440px, 50vh)",
            background:
              "radial-gradient(circle, rgba(40,90,255,0.14) 0%, rgba(20,50,200,0.06) 50%, transparent 75%)",
            filter: "blur(32px)",
          }}
        />

        <motion.div
          className="relative"
          style={{ width: "min(80vw, 440px, 50vh)" }}
          initial={{ opacity: 0, scale: 0.82 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <GlobeStickers
            markers={markers}
            onMarkerClick={handleMarkerClick}
            speed={0.004}
            frozen={!!focusId || !!openId}
            focusId={focusId}
            activeId={focusId}
            onDragStart={handleGlobeDrag}
          />
        </motion.div>
      </div>

      {/* Destination picker */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="relative z-20 w-full flex-shrink-0"
        style={{ paddingBottom: "calc(var(--nav-pad) + 34px)" }}
      >
        <div className="text-center text-[11px] font-bold tracking-wide mb-2" style={{ color: "var(--ink-muted)" }}>
          {he ? "או בחר יעד" : "or pick a destination"}
        </div>
        <div className="scroll-x" style={{ direction: he ? "rtl" : "ltr" }}>
          <div className="flex gap-2 px-4 mx-auto" style={{ width: "max-content" }}>
            {DESTINATIONS.map((d) => {
              const on = focusId === d.id;
              const trips = clinicsOf(d).length;
              return (
                <motion.button
                  key={d.id}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => handleChip(d.id)}
                  className="flex items-center gap-2 rounded-full h-11 ps-2 pe-4 text-[13px] font-bold border-0 cursor-pointer flex-shrink-0"
                  style={{
                    background: on ? "var(--ink)" : "var(--surface)",
                    color: on ? "var(--canvas)" : "var(--ink-2)",
                    boxShadow: on ? "0 6px 20px rgba(0,0,0,0.22)" : "inset 0 0 0 1px var(--line)",
                    transition: "background 0.18s, color 0.18s",
                  }}
                >
                  <span className="text-[22px] leading-none">{d.flag}</span>
                  <span>{he ? d.countryHe : d.country}</span>
                  {trips > 1 && (
                    <span
                      className="text-[10px] px-1.5 py-0.5 rounded-full"
                      style={{ background: on ? "rgba(255,255,255,0.18)" : "var(--canvas-soft)" }}
                    >
                      ×{trips}
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      </motion.div>

      {/* Destination popup */}
      <AnimatePresence>
        {open && (
          <DestinationSheet key={open.id} destination={open} onClose={handleClose} />
        )}
      </AnimatePresence>
    </div>
  );
}
