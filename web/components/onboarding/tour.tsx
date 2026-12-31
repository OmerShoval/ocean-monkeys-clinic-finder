"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { motion } from "motion/react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import type { ViewId } from "@/components/bottom-nav";
import { useLang } from "@/lib/lang-context";

gsap.registerPlugin(useGSAP);

interface Step {
  /** Which screen the step happens on. */
  view: ViewId;
  /** Destination whose sheet must be open for this step. */
  sheet?: string;
  /** `data-tour` name of the thing being pointed at. */
  target: string;
  /** Breathing room around the target, px. */
  pad?: number;
  radius?: number;
  he: { title: string; body: string };
  en: { title: string; body: string };
}

/** The walk: globe → a destination's sheet → all destinations → calendar → help. */
const STEPS: Step[] = [
  {
    view: "stage", target: "globe", pad: 10, radius: 999,
    he: { title: "הגלובוס", body: "גררו כדי לסובב אותו. כל דגל הוא מקום שעומר מלמד בו, ולחיצה על דגל פותחת את הסדנאות שם." },
    en: { title: "The globe", body: "Drag to spin it. Every flag is a place Omer teaches in, and tapping a flag opens the clinics there." },
  },
  {
    view: "stage", target: "chips", pad: 8, radius: 30,
    he: { title: "הסדנאות הקרובות", body: "אותם יעדים כרשימה, מהתאריך הקרוב ביותר והלאה. לחיצה מסובבת את הגלובוס ופותחת את היעד. ×2 אומר שיש שם שני חלונות תאריכים." },
    en: { title: "Coming up next", body: "The same places as a list, from the closest date onward. Tapping one turns the globe and opens it. ×2 means there are two date windows there." },
  },
  {
    view: "stage", sheet: "srilanka", target: "sheet-tabs", pad: 0, radius: 18,
    he: { title: "כרטיס יעד", body: "שלוש לשוניות: סקירה (הגל, הרמה, הגלשנים), תאריכים, והצטרפות, עם הודעת וואטסאפ מוכנה לעומר. סדנה שכבר הייתה? נרשמים שם מראש לשנה הבאה." },
    en: { title: "A destination card", body: "Three tabs: Overview (the wave, level, boards), Dates, and Join, with a WhatsApp message to Omer ready to send. Clinic already ran? Pre-book next year's there." },
  },
  {
    view: "stage", sheet: "srilanka", target: "sheet-windows", pad: 6, radius: 22,
    he: { title: "חלונות תאריכים", body: "ביעד עם כמה סדנאות בוחרים כאן את החלון. כל מה שמתחת מתעדכן לפיו." },
    en: { title: "Date windows", body: "When a place runs more than one clinic, pick the window here. Everything below follows it." },
  },
  {
    view: "stage", target: "nav-destinations", pad: 6, radius: 999,
    he: { title: "כל היעדים", body: "הכפתור הזה מראה את כל הסדנאות במקום אחד. בואו נסתכל." },
    en: { title: "All destinations", body: "This button shows every clinic in one place. Let's look." },
  },
  {
    view: "destinations", target: "filters", pad: 6, radius: 26,
    he: { title: "סינון", body: "לפי גלשן, כיוון הגל, רמה וסוג הגל. המספר ליד כל סינון אומר כמה סדנאות מתאימות." },
    en: { title: "Filters", body: "By board, wave direction, level and wave type. The number on each one is how many clinics match." },
  },
  {
    view: "destinations", target: "carousel", pad: 0, radius: 28,
    he: { title: "מדפדפים", body: "החליקו בין הסדנאות. לחיצה על התמונה שבמרכז פותחת את כרטיס היעד." },
    en: { title: "Browse", body: "Swipe through the clinics. Tapping the photo in the middle opens its card." },
  },
  {
    view: "destinations", target: "nav-calendar", pad: 6, radius: 999,
    he: { title: "לוח השנה", body: "כל הסדנאות לפי תאריך, כדי לראות מה מסתדר עם העבודה והחגים." },
    en: { title: "The calendar", body: "Every clinic by date, so you can see what fits around work and the holidays." },
  },
  {
    view: "calendar", target: "cal-trips", pad: 6, radius: 26,
    he: { title: "כל סדנה בצבע שלה", body: "העיגולים הם הסדנאות לפי הסדר, עם תאריך ההתחלה. לחיצה פותחת את הפרטים." },
    en: { title: "Every clinic has its colour", body: "The circles are the clinics in order, with their start date. Tap one for the details." },
  },
  {
    view: "calendar", target: "cal-months", pad: 4, radius: 26,
    he: { title: "הימים", body: "ימי הסדנה צבועים בצבע שלה. נקודה סגולה היא חג, כתומה היא אירוע בעולם. לחצו על יום כדי לראות מה יש בו." },
    en: { title: "The days", body: "Clinic days carry the clinic's colour. A purple dot is a Jewish holiday, an orange one a world event. Tap a day to see what is on." },
  },
  {
    view: "stage", target: "top-controls", pad: 6, radius: 999,
    he: { title: "שפה ועזרה", body: "EN מחליף לאנגלית. סימן השאלה מחזיר אתכם למסך הפתיחה, לסיור ולהמלצה." },
    en: { title: "Language and help", body: "עב switches to Hebrew. The question mark brings back the welcome screen, the tour and the recommendation." },
  },
  {
    view: "stage", target: "recommend", pad: 6, radius: 999,
    he: { title: "לא בטוחים לאן?", body: "שלוש שאלות קצרות על הגלשן, כיוון הגל והרמה, ונמליץ לכם על יעד. זהו, האתר שלכם." },
    en: { title: "Not sure where to go?", body: "Three short questions about your board, wave direction and level, and we recommend a place. That's it, the site is yours." },
  },
];

type Box = { x: number; y: number; width: number; height: number };

const find = (name: string) => document.querySelector<HTMLElement>(`[data-tour="${name}"]`);
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/**
 * Resolves with the target's box once it has stopped moving (views slide in,
 * sheets spring up), or with whatever was last seen after three seconds.
 */
function settle(name: string, cancelled: () => boolean): Promise<Box | null> {
  return new Promise((resolve) => {
    const t0 = performance.now();
    let last: Box | null = null;
    let still = 0;
    const tick = () => {
      if (cancelled()) return resolve(null);
      const el = find(name);
      if (el) {
        const r = el.getBoundingClientRect();
        const same = !!last && r.width > 0
          && Math.abs(r.x - last.x) < 1 && Math.abs(r.y - last.y) < 1
          && Math.abs(r.width - last.width) < 1 && Math.abs(r.height - last.height) < 1;
        still = same ? still + 1 : 0;
        last = { x: r.x, y: r.y, width: r.width, height: r.height };
        if (still >= 4) return resolve(last);
      }
      if (performance.now() - t0 > 3000) return resolve(last);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/**
 * The guided tour: a spotlight that glides from button to button while a card
 * says what each one does. It drives the real app underneath, changing views
 * and opening a sheet, so every stop is the live thing, not a picture of it.
 */
export function Tour({
  onView, onSheet, onDone,
}: {
  onView: (v: ViewId) => void;
  onSheet: (destId: string | null) => void;
  onDone: (next: "explore" | "quiz") => void;
}) {
  const { lang } = useLang();
  const he = lang === "he";
  /** Step asked for. */
  const [idx, setIdx] = useState(0);
  /** Step on screen, with the box its target settled at. */
  const [shown, setShown] = useState<{ i: number; box: Box } | null>(null);

  const root = useRef<HTMLDivElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const nextBtn = useRef<HTMLButtonElement>(null);
  const reduced = useRef(false);
  const first = useRef(true);

  // Wait for the step's target to be in place, then show it.
  useEffect(() => {
    let dead = false;
    settle(STEPS[idx].target, () => dead).then((box) => {
      if (dead) return;
      if (box) setShown({ i: idx, box });
      // A target that never showed up: don't strand the visitor, move on.
      else if (idx < STEPS.length - 1) setIdx(idx + 1);
    });
    return () => { dead = true; };
  }, [idx]);

  // Re-measure when the window changes shape.
  useEffect(() => {
    const onResize = () => {
      setShown((cur) => {
        if (!cur) return cur;
        const el = find(STEPS[cur.i].target);
        if (!el) return cur;
        const r = el.getBoundingClientRect();
        return { i: cur.i, box: { x: r.x, y: r.y, width: r.width, height: r.height } };
      });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Set-up that lives for the whole tour: the motion preference and the ring's pulse.
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add({ reduce: "(prefers-reduced-motion: reduce)", move: "(prefers-reduced-motion: no-preference)" }, (ctx) => {
      reduced.current = !!ctx.conditions?.reduce;
      if (reduced.current) return;
      gsap.fromTo(ring.current,
        { scale: 1, opacity: 0.9 },
        { scale: 1.12, opacity: 0, duration: 1.5, ease: "power2.out", repeat: -1, repeatDelay: 0.25 });
    });
  }, { scope: root });

  // Move the spotlight to the step's target and bring the card in beside it.
  const { context } = useGSAP(() => {
    if (!shown || !spot.current || !card.current) return;
    const step = STEPS[shown.i];
    const pad = step.pad ?? 8;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    // The target's box, padded and kept on screen.
    const x = clamp(shown.box.x - pad, 6, vw - 6);
    const y = clamp(shown.box.y - pad, 6, vh - 6);
    const width = clamp(shown.box.x + shown.box.width + pad, 6, vw - 6) - x;
    const height = clamp(shown.box.y + shown.box.height + pad, 6, vh - 6) - y;
    const borderRadius = Math.min(step.radius ?? 20, height / 2, width / 2);

    // The card goes where there is more room: under the target, or over it.
    const cw = card.current.offsetWidth;
    const ch = card.current.offsetHeight;
    const gap = 14;
    const below = vh - (y + height);
    const above = y;
    let top: number;
    if (below >= ch + gap + 12) top = y + height + gap;
    else if (above >= ch + gap + 12) top = y - ch - gap;
    else top = below > above ? vh - ch - 16 : 16;
    const left = clamp(x + width / 2 - cw / 2, 12, vw - cw - 12);

    const instant = reduced.current;
    if (first.current) {
      // Open from a point at the target's centre, so the dark doesn't snap in.
      gsap.set(spot.current, { x: x + width / 2, y: y + height / 2, width: 0, height: 0, borderRadius: 999 });
      gsap.to(root.current, { autoAlpha: 1, duration: instant ? 0 : 0.35 });
      first.current = false;
    }
    gsap.to(spot.current, {
      x, y, width, height, borderRadius,
      duration: instant ? 0 : 0.6, ease: "power3.inOut", overwrite: true,
    });
    gsap.fromTo(card.current,
      { x: left, y: top + (instant ? 0 : 12), autoAlpha: 0 },
      {
        x: left, y: top, autoAlpha: 1,
        duration: instant ? 0 : 0.4, delay: instant ? 0 : 0.3, ease: "power3.out", overwrite: true,
        onComplete: () => nextBtn.current?.focus({ preventScroll: true }),
      });
  }, { dependencies: [shown, lang], scope: root });

  // Changing step: point the app at the right screen first, then ask for it.
  const goTo = (i: number) => {
    if (i < 0 || i >= STEPS.length || i === idx) return;
    const step = STEPS[i];
    // Made inside the GSAP context, so it is cleaned up with everything else.
    context.add(() => gsap.to(card.current, { autoAlpha: 0, duration: 0.15, overwrite: true }));
    onView(step.view);
    onSheet(step.sheet ?? null);
    setIdx(i);
  };

  // Keys: Escape leaves, and the arrows follow the reading direction.
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (e.key === "Escape") onDone("explore");
    const fwd = he ? "ArrowLeft" : "ArrowRight";
    const back = he ? "ArrowRight" : "ArrowLeft";
    if (e.key === fwd && idx < STEPS.length - 1) goTo(idx + 1);
    if (e.key === back) goTo(idx - 1);
  });
  useEffect(() => {
    const handler = (e: KeyboardEvent) => onKey(e);
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const cur = shown ? STEPS[shown.i] : STEPS[0];
  const text = cur[lang];
  const n = shown ? shown.i : 0;
  const last = n === STEPS.length - 1;
  const Fwd = he ? ArrowLeft : ArrowRight;
  const Back = he ? ArrowRight : ArrowLeft;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={he ? "סיור באתר" : "Site tour"}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-[100]"
    >
     {/* Covers the app, so nothing underneath takes a stray tap mid-tour. */}
     <div ref={root} className="absolute inset-0 overflow-hidden" style={{ visibility: "hidden", opacity: 0 }}>
      {/* The light. Its shadow is the dark around it. */}
      <div
        ref={spot}
        className="absolute top-0 left-0 pointer-events-none"
        style={{ boxShadow: "0 0 0 2px rgba(255,255,255,0.92), 0 0 0 200vmax rgba(10,10,9,0.74)", willChange: "transform, width, height" }}
      >
        <div ref={ring} className="absolute -inset-1 rounded-[inherit]" style={{ boxShadow: "0 0 0 2px var(--coral)", opacity: 0 }} />
      </div>

      {/* The card */}
      <div
        ref={card}
        aria-live="polite"
        className="absolute top-0 left-0 rounded-[26px] p-[18px]"
        style={{
          width: "min(348px, calc(100vw - 24px))",
          background: "var(--night-2)",
          color: "var(--on-night)",
          boxShadow: "0 24px 70px rgba(0,0,0,0.5), inset 0 0 0 1px var(--night-line)",
          direction: he ? "rtl" : "ltr",
          visibility: "hidden",
        }}
      >
        <div className="flex items-center justify-between gap-3">
          <span className="label tnum" style={{ color: "var(--coral)" }}>
            {he ? `${n + 1} מתוך ${STEPS.length}` : `${n + 1} of ${STEPS.length}`}
          </span>
          <button
            onClick={() => onDone("explore")}
            className="label h-8 px-2 -my-2 border-0 bg-transparent cursor-pointer"
            style={{ color: "var(--on-night-2)" }}
          >
            {he ? "דלג" : "Skip"}
          </button>
        </div>

        {/* Progress */}
        <div className="mt-2.5 h-[3px] rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.1)" }}>
          <div
            className="h-full rounded-full"
            style={{
              width: `${((n + 1) / STEPS.length) * 100}%`,
              background: "var(--coral)",
              transition: "width 0.5s cubic-bezier(0.22,1,0.36,1)",
            }}
          />
        </div>

        <h2 className="mt-3.5 text-[21px] font-black leading-[1.1] tracking-[-0.035em]">{text.title}</h2>
        <p className="mt-1.5 text-[14px] font-medium leading-[1.55]" style={{ color: "var(--on-night-2)" }}>{text.body}</p>

        <div className="mt-4 flex items-center gap-2">
          {n > 0 && (
            <button
              onClick={() => goTo(n - 1)}
              aria-label={he ? "הקודם" : "Back"}
              className="w-11 h-11 rounded-full flex items-center justify-center border-0 cursor-pointer flex-shrink-0"
              style={{ background: "rgba(255,255,255,0.08)", color: "var(--on-night)" }}
            >
              <Back className="size-[18px]" />
            </button>
          )}
          {last ? (
            <>
              <button
                onClick={() => onDone("quiz")}
                className="flex-1 h-11 rounded-full flex items-center justify-center gap-1.5 text-[13.5px] font-black border-0 cursor-pointer"
                style={{ background: "var(--coral)", color: "var(--on-coral)" }}
              >
                <Sparkles className="size-4" />
                {he ? "תמליצו לי" : "Recommend"}
              </button>
              <button
                ref={nextBtn}
                onClick={() => onDone("explore")}
                className="flex-1 h-11 rounded-full text-[13.5px] font-black border-0 cursor-pointer"
                style={{ background: "var(--surface)", color: "var(--ink)" }}
              >
                {he ? "יאללה, לשוטט" : "Let me explore"}
              </button>
            </>
          ) : (
            <button
              ref={nextBtn}
              onClick={() => goTo(n + 1)}
              className="flex-1 h-11 rounded-full flex items-center justify-center gap-2 text-[14px] font-black border-0 cursor-pointer"
              style={{ background: "var(--surface)", color: "var(--ink)" }}
            >
              {he ? "הבא" : "Next"}
              <Fwd className="size-[18px]" />
            </button>
          )}
        </div>
      </div>
     </div>
    </motion.div>
  );
}
