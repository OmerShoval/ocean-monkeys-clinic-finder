"use client";

import { motion } from "motion/react";
import { useMemo } from "react";
import { Sparkles } from "lucide-react";
import { DESTINATIONS, clinicsOf, closestDate, closestFirst } from "@/lib/clinics";
import { useToday } from "@/lib/today";
import { useLang } from "@/lib/lang-context";
import { CORAL } from "@/lib/tokens";
import { GlobeStickers } from "@/components/ui/cobe-globe-stickers";
import SplitText from "@/components/reactbits/SplitText";
import StarBorder from "@/components/reactbits/StarBorder";

const H1_SIZE = "clamp(44px, 13vw, 68px)";

/**
 * The clinics' first screen: the globe. Which destination it faces and whether a sheet is open are
 * owned by the page, so the tour and the recommendation can drive them too.
 */
export function StageView({
  focusId, frozen, onMarker, onChip, onRelease, onRecommend,
}: {
  /** Destination the globe is turned to (chip or sticker). */
  focusId: string | null;
  frozen: boolean;
  /** A flag on the globe was tapped. */
  onMarker: (id: string) => void;
  /** A destination chip was tapped: turn first, then open. */
  onChip: (id: string) => void;
  /** The visitor grabbed the globe. */
  onRelease: () => void;
  onRecommend: () => void;
}) {
  const { lang } = useLang();
  const he = lang === "he";
  const today = useToday();
  // Closest date with room first (rightmost in Hebrew), then round the year.
  const ordered = useMemo(() => [...DESTINATIONS].sort(closestFirst(today)), [today]);

  const markers = useMemo(
    () => DESTINATIONS.map((d) => ({
      id: d.id,
      location: d.location,
      sticker: d.flag,
      label: he ? d.countryHe : d.country,
    })),
    [he],
  );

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
        <h1 className="font-black" style={{ fontSize: H1_SIZE, lineHeight: 1, letterSpacing: "-0.04em", color: "var(--ink)" }}>
          <SplitText
            tag="span"
            text={he ? "בחרו את" : "Choose"}
            splitType="words"
            effect="blur"
            trigger="load"
            delay={90}
            duration={0.9}
            className="!block"
          />
          <span style={{ display: "block", fontFamily: "HeeboLine, var(--font-heebo), sans-serif", WebkitTextStroke: "1.8px var(--ink)", color: "transparent" }}>
            <SplitText
              tag="span"
              text={he ? "הגל שלכם" : "Your Wave"}
              splitType="words"
              effect="blur"
              trigger="load"
              delay={90}
              duration={0.9}
              className="!block"
            />
          </span>
        </h1>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.45 }}
          className="mt-2.5 text-[12px] font-semibold tracking-wide"
          style={{ color: "var(--ink-muted)" }}
        >
          {he ? "סובבו את הגלובוס ולחצו על דגל" : "Spin the globe and tap a flag"}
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
          data-tour="globe"
          className="relative"
          style={{ width: "min(80vw, 440px, 50vh)" }}
          initial={{ opacity: 0, scale: 0.82 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
        >
          <GlobeStickers
            markers={markers}
            onMarkerClick={onMarker}
            speed={0.004}
            frozen={frozen}
            focusId={focusId}
            activeId={focusId}
            onDragStart={onRelease}
          />
        </motion.div>
      </div>

      {/* Destination picker + the "recommend for me" way in */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.5 }}
        className="relative z-20 w-full flex-shrink-0"
        style={{ paddingBottom: "calc(var(--nav-pad) + 10px)" }}
      >
        <div className="label text-center mb-2" style={{ color: "var(--ink-muted)" }}>
          {he ? "הסדנאות הקרובות" : "Coming up next"}
        </div>
        <div data-tour="chips" className="scroll-x" style={{ direction: he ? "rtl" : "ltr" }}>
          <div className="flex gap-2 px-4 mx-auto" style={{ width: "max-content" }}>
            {ordered.map((d) => {
              const on = focusId === d.id;
              const trips = clinicsOf(d).length;
              return (
                <motion.button
                  key={d.id}
                  whileTap={{ scale: 0.93 }}
                  onClick={() => onChip(d.id)}
                  className="flex items-center gap-2 rounded-full h-12 ps-2.5 pe-4 text-[13px] font-extrabold border-0 cursor-pointer flex-shrink-0"
                  style={{
                    background: on ? "var(--ink)" : "var(--surface)",
                    color: on ? "var(--canvas)" : "var(--ink-2)",
                    boxShadow: on ? "0 6px 20px rgba(0,0,0,0.22)" : "inset 0 0 0 1px var(--line)",
                    transition: "background 0.18s, color 0.18s",
                  }}
                >
                  <span className="text-[22px] leading-none">{d.flag}</span>
                  <span className="flex flex-col items-start leading-[1.15]">
                    <span>{he ? d.countryHe : d.country}</span>
                    <span className="tnum text-[10.5px] font-semibold" style={{ opacity: on ? 0.75 : 0.6 }}>
                      {closestDate(d, today, lang)}
                    </span>
                  </span>
                  {trips > 1 && (
                    <span
                      className="tnum text-[10px] px-1.5 py-0.5 rounded-full"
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

        <div className="flex justify-center mt-3 px-4">
          <StarBorder
            data-tour="recommend"
            onClick={onRecommend}
            color={CORAL}
            trailColor={CORAL}
            duration={5}
            thickness={1.5}
            radius={999}
            glow={0.7}
            trailLength={0.35}
            backgroundColor="var(--ink)"
            textColor="var(--canvas)"
            borderColor="rgba(255,255,255,0.14)"
            className="text-[13px] !font-extrabold tracking-[-0.01em]"
            style={{ height: 44, padding: "0 18px", direction: he ? "rtl" : "ltr" }}
          >
            <Sparkles className="size-[15px]" strokeWidth={2.4} style={{ color: "var(--coral)" }} />
            {he ? "לא בטוחים? תמליצו לי" : "Not sure? Recommend for me"}
          </StarBorder>
        </div>
      </motion.div>
    </div>
  );
}
