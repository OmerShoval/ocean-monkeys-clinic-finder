"use client";

import { useEffect, useRef } from "react";
import { motion } from "motion/react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ChevronLeft, ChevronRight, Compass, Sparkles, X } from "lucide-react";
import { useLang } from "@/lib/lang-context";
import SplitText from "@/components/reactbits/SplitText";

gsap.registerPlugin(useGSAP);

const COPY = {
  he: {
    label: "עומר שובל · סדנאות גלישה",
    title: "בואו נמצא את הגל שלכם",
    sub: "סדנאות גלישה מסביב לעולם. איך תרצו להתחיל?",
    tourTitle: "תראו לי את האתר",
    tourBody: "סיור של דקה: איפה לוחצים, ומה כל כפתור עושה.",
    quizTitle: "תמליצו לי על יעד",
    quizBody: "שלוש שאלות על הגלשן, כיוון הגל והרמה, ונתאים לכם סדנה.",
    skip: "אסתדר לבד",
    close: "סגור",
    lang: "EN",
  },
  en: {
    label: "Omer Shoval · Surf clinics",
    title: "Let's find your wave",
    sub: "Surf clinics around the world. How would you like to start?",
    tourTitle: "Show me around",
    tourBody: "A one-minute tour: where to tap, and what every button does.",
    quizTitle: "Recommend a clinic for me",
    quizBody: "Three questions about your board, wave direction and level, and we match you a clinic.",
    skip: "I'll look around myself",
    close: "Close",
    lang: "עב",
  },
} as const;

/** First thing a new visitor meets in the clinics: two ways in, or straight to the site. */
export function Welcome({
  onTour, onQuiz, onSkip,
}: { onTour: () => void; onQuiz: () => void; onSkip: () => void }) {
  const { lang, setLang } = useLang();
  const he = lang === "he";
  const t = COPY[lang];
  const root = useRef<HTMLDivElement>(null);
  const Go = he ? ChevronLeft : ChevronRight;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onSkip(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onSkip]);

  // One timeline brings the screen in: label, then the two choices, then the way out.
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(".w-glow",   { scale: 0.6, autoAlpha: 0, duration: 1.4, ease: "power2.out" }, 0)
        .from(".w-label",  { y: 10, autoAlpha: 0, duration: 0.5 }, 0.1)
        .from(".w-sub",    { y: 12, autoAlpha: 0, duration: 0.6 }, 0.55)
        .from(".w-choice", { y: 26, autoAlpha: 0, duration: 0.7, stagger: 0.11 }, 0.7)
        .from(".w-skip",   { autoAlpha: 0, duration: 0.5 }, 1.15);
    });
  }, { scope: root });

  return (
    <motion.div
      ref={root}
      role="dialog"
      aria-modal="true"
      aria-label={t.title}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-[95] flex flex-col overflow-hidden"
      style={{
        background: "rgba(20,20,20,0.86)",
        backdropFilter: "blur(22px) saturate(1.2)",
        WebkitBackdropFilter: "blur(22px) saturate(1.2)",
        color: "var(--on-night)",
        direction: he ? "rtl" : "ltr",
      }}
    >
      {/* A warm light behind the words */}
      <div
        className="w-glow absolute pointer-events-none rounded-full"
        style={{
          width: "min(120vw, 720px)", height: "min(120vw, 720px)",
          top: "-18%", left: "50%", translate: "-50% 0",
          background: "radial-gradient(circle, color-mix(in srgb, var(--coral) 38%, transparent) 0%, transparent 62%)",
          filter: "blur(30px)",
        }}
      />

      {/* Top row */}
      <div
        className="relative flex items-center justify-between px-4 flex-shrink-0"
        style={{ paddingTop: "max(18px, calc(env(safe-area-inset-top) + 12px))", direction: "ltr" }}
      >
        <button
          onClick={() => setLang(he ? "en" : "he")}
          aria-label={he ? "Switch to English" : "עברית"}
          className="w-11 h-11 rounded-full flex items-center justify-center text-[12px] font-black border-0 cursor-pointer"
          style={{ background: "rgba(255,255,255,0.1)", color: "var(--on-night)" }}
        >
          {t.lang}
        </button>
        <button
          onClick={onSkip}
          aria-label={t.close}
          className="w-11 h-11 rounded-full flex items-center justify-center border-0 cursor-pointer"
          style={{ background: "rgba(255,255,255,0.1)", color: "var(--on-night)" }}
        >
          <X className="size-5" />
        </button>
      </div>

      {/* Body */}
      <div className="relative flex-1 min-h-0 scroll-y flex flex-col justify-center px-5 py-6">
        <div className="w-full max-w-[420px] mx-auto">
          <div className="w-label label" style={{ color: "var(--coral)" }}>{t.label}</div>

          <SplitText
            key={t.title}
            tag="h1"
            text={t.title}
            splitType="words"
            effect="blur"
            trigger="load"
            delay={80}
            duration={0.9}
            textAlign="start"
            className="!block mt-3 font-black text-[clamp(38px,11vw,54px)] leading-[1.02] tracking-[-0.04em]"
          />

          <p className="w-sub mt-3 text-[15px] font-medium leading-relaxed" style={{ color: "var(--on-night-2)" }}>
            {t.sub}
          </p>

          <div className="mt-7 flex flex-col gap-3">
            <button
              onClick={onTour}
              className="w-choice group flex items-center gap-4 w-full rounded-[26px] p-4 text-start border-0 cursor-pointer"
              style={{ background: "var(--surface)", color: "var(--ink)", boxShadow: "0 18px 50px rgba(0,0,0,0.35)" }}
            >
              <span className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: "var(--ink)", color: "var(--canvas)" }}>
                <Compass className="size-6" strokeWidth={2} />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[18px] font-black tracking-[-0.03em] leading-tight">{t.tourTitle}</span>
                <span className="block text-[13px] font-medium mt-1 leading-snug" style={{ color: "var(--ink-muted)" }}>{t.tourBody}</span>
              </span>
              <Go className="size-5 flex-shrink-0" style={{ color: "var(--ink-muted)" }} />
            </button>

            <button
              onClick={onQuiz}
              className="w-choice group flex items-center gap-4 w-full rounded-[26px] p-4 text-start border-0 cursor-pointer"
              style={{ background: "var(--night-3)", color: "var(--on-night)", boxShadow: "inset 0 0 0 1px var(--night-line)" }}
            >
              <span className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0" style={{ background: "var(--coral)", color: "var(--on-coral)" }}>
                <Sparkles className="size-6" strokeWidth={2} />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[18px] font-black tracking-[-0.03em] leading-tight">{t.quizTitle}</span>
                <span className="block text-[13px] font-medium mt-1 leading-snug" style={{ color: "var(--on-night-2)" }}>{t.quizBody}</span>
              </span>
              <Go className="size-5 flex-shrink-0" style={{ color: "var(--on-night-2)" }} />
            </button>
          </div>

          <div className="w-skip mt-5 text-center">
            <button
              onClick={onSkip}
              className="h-11 px-4 text-[13.5px] font-bold border-0 bg-transparent cursor-pointer underline underline-offset-4"
              style={{ color: "var(--on-night-2)" }}
            >
              {t.skip}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
