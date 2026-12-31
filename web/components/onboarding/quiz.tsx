"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { CalendarDays, Check, ChevronLeft, ChevronRight, MessageCircle, Minus, RotateCcw, TriangleAlert, X } from "lucide-react";
import { GROUPS, clinicsOf, isPast, isPrebook, prebookSeason, statusText, wa, type Level } from "@/lib/clinics";
import { BOARD_LABEL, LEVEL_LABEL, type Board, type Direction, type Tx } from "@/lib/locations";
import { recommend, type Answers, type Match, type ReasonTone } from "@/lib/recommend";
import { useLang } from "@/lib/lang-context";
import { useToday } from "@/lib/today";
import CountUp from "@/components/reactbits/CountUp";

gsap.registerPlugin(useGSAP, DrawSVGPlugin);

type Lang = "he" | "en";
const QUESTIONS = 3;

/* ── Line art, drawn on by GSAP when a question arrives ── */

/** Three outlines on one baseline, so their lengths compare across the cards. */
const BOARD_ART: Record<Board, { outline: string; stringer: string }> = {
  longboard: {
    outline: "M20 4 C30 4 33 30 33 62 C33 90 30 108 26 116 L14 116 C10 108 7 90 7 62 C7 30 10 4 20 4 Z",
    stringer: "M20 11 V111",
  },
  midlength: {
    outline: "M20 24 C28 26 32.5 47 32.5 71 C32.5 93 29 109 24.5 116 L15.5 116 C11 109 7.5 93 7.5 71 C7.5 47 12 26 20 24 Z",
    stringer: "M20 31 V111",
  },
  shortboard: {
    outline: "M20 46 C25 56 30 69 30 85 C30 100 27 110 23 116 L17 116 C13 110 10 100 10 85 C10 69 15 56 20 46 Z",
    stringer: "M20 55 V111",
  },
};

function BoardArt({ kind }: { kind: Board }) {
  const a = BOARD_ART[kind];
  return (
    <svg viewBox="0 0 40 120" className="h-[112px] w-auto" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path className="q-draw" d={a.outline} strokeWidth="1.8" />
      <path className="q-draw" d={a.stringer} strokeWidth="1" opacity="0.45" />
    </svg>
  );
}

/** A wave that peels one way, with an arrow for the way you ride it. */
function WaveArt({ dir }: { dir: Direction }) {
  return (
    <svg viewBox="0 0 120 70" className="h-[66px] w-auto" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g transform={dir === "left" ? "translate(120 0) scale(-1 1)" : undefined}>
        <path className="q-draw" d="M6 50 C28 50 40 44 50 31 C58 20 70 12 84 13 C97 14 104 24 99 32 C96 37 89 37 87 31" strokeWidth="2" />
        <path className="q-draw" d="M56 58 H106" strokeWidth="2" opacity="0.6" />
        <path className="q-draw" d="M98 52 L106 58 L98 64" strokeWidth="2" opacity="0.6" />
      </g>
    </svg>
  );
}

function LevelArt({ level }: { level: Level }) {
  const filled = { beginner: 1, intermediate: 2, advanced: 3 }[level];
  return (
    <svg viewBox="0 0 34 30" className="h-[30px] w-auto" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <rect key={i} x={i * 12} y={20 - i * 9} width="8" height={10 + i * 9} rx="2.5" fill="currentColor" opacity={i < filled ? 1 : 0.2} />
      ))}
    </svg>
  );
}

/** Draws the `.q-draw` strokes inside `ref` once, when the question mounts. */
function useDrawOn(ref: React.RefObject<HTMLDivElement | null>) {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".q-draw", { drawSVG: 0, duration: 0.9, ease: "power2.out", stagger: 0.07, delay: 0.12 });
    });
  }, { scope: ref });
}

/* ── Building blocks ── */

function Choice({
  on, onClick, className = "", children,
}: { on: boolean; onClick: () => void; className?: string; children: React.ReactNode }) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      onClick={onClick}
      aria-pressed={on}
      className={`rounded-[22px] border-0 cursor-pointer ${className}`}
      style={{
        background: on ? "var(--surface)" : "var(--night-2)",
        color: on ? "var(--ink)" : "var(--on-night)",
        boxShadow: on ? "0 14px 40px rgba(0,0,0,0.4)" : "inset 0 0 0 1px var(--night-line)",
        transition: "background 0.18s, color 0.18s, box-shadow 0.18s",
      }}
    >
      {children}
    </motion.button>
  );
}

const sub = (on: boolean): React.CSSProperties => ({ color: on ? "var(--ink-muted)" : "var(--on-night-2)" });

/* ── The three questions ── */

function BoardStep({ lang, value, onPick }: { lang: Lang; value?: Answers["board"]; onPick: (v: Answers["board"]) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useDrawOn(ref);
  const he = lang === "he";
  const SIZE: Record<Board, Tx> = {
    longboard:  { he: "9′ ומעלה",   en: "9′ and up" },
    midlength:  { he: "7′ עד 8′6",  en: "7′ to 8′6" },
    shortboard: { he: "מתחת ל-7′",  en: "Under 7′" },
  };
  return (
    <div ref={ref}>
      <div className="grid grid-cols-3 gap-2.5">
        {(["longboard", "midlength", "shortboard"] as Board[]).map((b) => {
          const on = value === b;
          return (
            <Choice key={b} on={on} onClick={() => onPick(b)} className="flex flex-col items-center px-1.5 pt-4 pb-3.5">
              <BoardArt kind={b} />
              <span className="mt-3 text-[14px] font-black tracking-[-0.02em] leading-tight">{BOARD_LABEL[b][lang]}</span>
              <span className="tnum mt-1 text-[11px] font-semibold" style={{ ...sub(on), direction: "ltr" }}>{SIZE[b][lang]}</span>
            </Choice>
          );
        })}
      </div>
      <Choice on={value === "any"} onClick={() => onPick("any")} className="mt-2.5 w-full h-[52px] text-[14px] font-extrabold">
        {he ? "עוד לא החלטתי, פתוח/ה לכל גלשן" : "Not decided yet, open to any board"}
      </Choice>
    </div>
  );
}

function DirectionStep({ lang, value, onPick }: { lang: Lang; value?: Answers["direction"]; onPick: (v: Answers["direction"]) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useDrawOn(ref);
  const he = lang === "he";
  const OPTS: { id: Direction; title: Tx; note: Tx }[] = [
    { id: "right", title: { he: "ימינה", en: "Rights" }, note: { he: "רגולר גולש עם הפנים לגל", en: "Regular-footers ride facing the wave" } },
    { id: "left",  title: { he: "שמאלה", en: "Lefts" },  note: { he: "גופי גולש עם הפנים לגל",  en: "Goofy-footers ride facing the wave" } },
  ];
  return (
    // Rights sit on the right and lefts on the left, in both languages.
    <div ref={ref}>
      <div className="grid grid-cols-2 gap-2.5" style={{ direction: "rtl" }}>
        {OPTS.map((o) => {
          const on = value === o.id;
          return (
            <Choice key={o.id} on={on} onClick={() => onPick(o.id)} className="flex flex-col items-center px-3 pt-5 pb-4">
              <WaveArt dir={o.id} />
              <span className="mt-3 text-[19px] font-black tracking-[-0.03em]">{o.title[lang]}</span>
              <span className="mt-1 text-[11.5px] font-semibold leading-snug text-center" style={{ ...sub(on), direction: he ? "rtl" : "ltr" }}>{o.note[lang]}</span>
            </Choice>
          );
        })}
      </div>
      <Choice on={value === "any"} onClick={() => onPick("any")} className="mt-2.5 w-full h-[52px] text-[14px] font-extrabold">
        {he ? "שני הכיוונים טובים לי" : "Either way works for me"}
      </Choice>
    </div>
  );
}

function LevelStep({ lang, value, onPick }: { lang: Lang; value?: Level; onPick: (v: Level) => void }) {
  const NOTE: Record<Level, Tx> = {
    beginner:     { he: "קצף וגלים ירוקים ראשונים",            en: "Whitewater and first green waves" },
    intermediate: { he: "גולשים לאורך הגל ועובדים על פניות",   en: "Riding down the line, working on turns" },
    advanced:     { he: "גלים חזקים, ריף ומהירות",              en: "Powerful waves, reef and speed" },
  };
  return (
    <div className="flex flex-col gap-2.5">
      {(["beginner", "intermediate", "advanced"] as Level[]).map((l) => {
        const on = value === l;
        return (
          <Choice key={l} on={on} onClick={() => onPick(l)} className="flex items-center gap-4 w-full px-4 py-4 text-start">
            <span className="flex-shrink-0" style={{ color: on ? "var(--ink)" : "var(--coral)" }}><LevelArt level={l} /></span>
            <span className="flex-1 min-w-0">
              <span className="block text-[17px] font-black tracking-[-0.03em] leading-tight">{LEVEL_LABEL[l][lang]}</span>
              <span className="block mt-0.5 text-[12.5px] font-medium leading-snug" style={sub(on)}>{NOTE[l][lang]}</span>
            </span>
          </Choice>
        );
      })}
    </div>
  );
}

/* ── The answer ── */

const TONE: Record<ReasonTone, { icon: typeof Check; color: string }> = {
  good: { icon: Check,         color: "#3ddc84" },
  ok:   { icon: Minus,         color: "rgba(255,255,255,0.55)" },
  warn: { icon: TriangleAlert, color: "#F0A830" },
};

function Result({
  lang, answers, matches, today, onReveal, onRestart,
}: {
  lang: Lang;
  answers: Answers;
  matches: Match[];
  today: string;
  onReveal: (destId: string) => void;
  onRestart: () => void;
}) {
  const he = lang === "he";
  const ref = useRef<HTMLDivElement>(null);
  const [pick, setPick] = useState(0);
  const m = matches[pick] ?? matches[0];
  const others = matches.map((x, i) => ({ x, i })).filter(({ i }) => i !== pick).slice(0, 2);
  const Go = he ? ChevronLeft : ChevronRight;

  // The reveal, in order: the place, the score, why, what to do next.
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Reasons come in from the side the line starts on (right in Hebrew).
      const s = he ? -1 : 1;
      gsap.timeline({ defaults: { ease: "power3.out" } })
        .from(".r-hero",   { y: 34, scale: 0.94, autoAlpha: 0, duration: 0.8 })
        .from(".r-photo",  { scale: 1.18, duration: 1.6, ease: "power2.out" }, 0)
        .from(".r-wave",   { y: 10, autoAlpha: 0, duration: 0.5 }, "-=1.0")
        .from(".r-reason", { x: -18 * s, autoAlpha: 0, duration: 0.45, stagger: 0.09 }, "-=0.8")
        .from(".r-next",   { y: 14, autoAlpha: 0, duration: 0.5, stagger: 0.08 }, "-=0.45");
    });
  }, { dependencies: [pick], scope: ref, revertOnUpdate: true });

  if (!m) return null;
  const { destination: d, profile: p, next } = m;
  // The next trip there, or the last one run, lends the photo and colour.
  const lead = next ?? clinicsOf(d)[0];
  const photo = lead.image;
  const accent = lead.accentColor;

  const said = {
    board: answers.board === "any" ? (he ? "כל גלשן" : "any board") : BOARD_LABEL[answers.board][lang],
    dir: answers.direction === "any"
      ? (he ? "ימינה וגם שמאלה" : "rights and lefts")
      : answers.direction === "right" ? (he ? "גלים ימניים" : "rights") : (he ? "גלים שמאליים" : "lefts"),
    level: LEVEL_LABEL[answers.level][lang],
  };
  const waMsg = `היי עומר, האתר המליץ לי על ${d.countryHe}. גלשן: ${answers.board === "any" ? "כל גלשן" : BOARD_LABEL[answers.board].he}. כיוון: ${answers.direction === "any" ? "ימינה וגם שמאלה" : answers.direction === "right" ? "גלים ימניים" : "גלים שמאליים"}. רמה: ${LEVEL_LABEL[answers.level].he}. אשמח לשמוע עוד 🌊`;

  // A finished trip, or one without dates yet, takes pre-bookings in two group sizes.
  const prebook = isPrebook(lead, today);
  const sizes = GROUPS.map((g) => `${he ? g.he : g.en} (${he ? g.sizeHe : g.sizeEn})`).join(he ? " או " : " or ");
  const when = prebook
    ? `${prebookSeason(lead, lang)} · ${sizes}`
    : `${he ? lead.datesHe : lead.dates} · ${statusText(lead, today, lang)}`;
  const whenLabel = prebook ? (he ? "הרשמה מוקדמת פתוחה" : "Pre-booking open") : (he ? "הסדנה הבאה" : "Next clinic");

  return (
    <div ref={ref}>
      <div className="label" style={{ color: "var(--coral)" }}>{he ? "ההתאמה שלכם" : "Your match"}</div>

      {/* The place */}
      <div className="r-hero relative mt-3 overflow-hidden rounded-[30px]" style={{ height: 228, background: "var(--night-3)", boxShadow: "0 24px 70px rgba(0,0,0,0.5)" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo} alt="" className="r-photo absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.86) 0%, rgba(0,0,0,0.15) 55%, rgba(0,0,0,0.35) 100%)" }} />
        <div className="absolute top-3.5 start-3.5 flex items-baseline gap-1.5 rounded-full ps-3 pe-3.5 py-1.5" style={{ background: "rgba(10,10,9,0.72)", backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)" }}>
          <CountUp key={`${d.id}-${m.score}`} to={m.score} suffix="%" duration={1.3} delay={0.25} easing="expo" trigger="load" className="text-[19px] font-black tracking-[-0.03em]" style={{ direction: "ltr" }} />
          <span className="label" style={{ color: "var(--on-night-2)" }}>{he ? "התאמה" : "match"}</span>
        </div>
        <div className="absolute inset-x-0 bottom-0 p-4">
          <div className="text-[38px] font-black leading-[0.98] tracking-[-0.045em]">{d.flag} {he ? d.countryHe : d.country}</div>
          <div className="mt-1 text-[12.5px] font-semibold" style={{ color: "rgba(255,255,255,0.78)" }}>📍 {he ? lead.locHe : lead.loc}</div>
        </div>
      </div>

      <p className="r-wave mt-4 text-[15px] font-semibold leading-[1.5]">{p.wave[lang]}</p>

      {/* Why */}
      <ul className="mt-3 flex flex-col gap-2 list-none">
        {m.reasons.map((r, i) => {
          const { icon: Icon, color } = TONE[r.tone];
          return (
            <li key={i} className="r-reason flex items-start gap-2.5 text-[13.5px] font-medium leading-snug" style={{ color: "rgba(255,255,255,0.86)" }}>
              <span className="mt-[1px] w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: "rgba(255,255,255,0.08)", color }}>
                <Icon className="size-3" strokeWidth={3} />
              </span>
              <span>{r.text[lang]}</span>
            </li>
          );
        })}
      </ul>

      {/* When */}
      <div className="r-next mt-4 flex items-center gap-2.5 rounded-2xl px-3.5 py-3" style={{ background: "var(--night-2)", boxShadow: "inset 0 0 0 1px var(--night-line)" }}>
        <CalendarDays className="size-[18px] flex-shrink-0" style={{ color: accent, filter: "brightness(1.35)" }} />
        <div className="min-w-0">
          <div className="label" style={{ color: "var(--on-night-2)" }}>{whenLabel}</div>
          <div className="mt-0.5 text-[13.5px] font-bold leading-snug">{when}</div>
          {isPast(lead, today) && (
            <div className="tnum mt-1 text-[12px] font-medium" style={{ color: "var(--on-night-2)" }}>
              {he ? `הסדנה האחרונה כבר הייתה: ${lead.datesHe}` : `The last clinic already happened: ${lead.dates}`}
            </div>
          )}
        </div>
      </div>

      {/* What to do with it */}
      <div className="r-next mt-3 flex flex-col gap-2">
        <button
          onClick={() => onReveal(d.id)}
          className="w-full h-[52px] rounded-2xl flex items-center justify-center gap-2 text-[15px] font-black border-0 cursor-pointer"
          style={{ background: "var(--surface)", color: "var(--ink)" }}
        >
          {he ? "להראות לי את היעד" : "Show me this place"}
          <Go className="size-[18px]" />
        </button>
        <a
          href={wa(waMsg)}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full h-[52px] rounded-2xl flex items-center justify-center gap-2 text-[14.5px] font-black no-underline"
          style={{ background: "var(--night-3)", color: "var(--on-night)", boxShadow: "inset 0 0 0 1px var(--night-line)" }}
        >
          <MessageCircle className="size-[18px]" />
          {he ? "לשלוח לעומר את ההתאמה" : "Send Omer my match"}
        </a>
      </div>

      {/* Runners-up */}
      {others.length > 0 && (
        <div className="r-next mt-6">
          <div className="label" style={{ color: "var(--on-night-2)" }}>{he ? "גם מתאים לכם" : "Also a fit"}</div>
          <div className="mt-2 flex flex-col gap-2">
            {others.map(({ x, i }) => (
              <button
                key={x.destination.id}
                onClick={() => setPick(i)}
                className="flex items-center gap-3 w-full rounded-2xl px-3.5 py-3 text-start border-0 cursor-pointer"
                style={{ background: "var(--night-2)", color: "var(--on-night)", boxShadow: "inset 0 0 0 1px var(--night-line)" }}
              >
                <span className="text-[24px] leading-none">{x.destination.flag}</span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[15px] font-black tracking-[-0.02em]">{he ? x.destination.countryHe : x.destination.country}</span>
                  <span className="block text-[12px] font-medium truncate" style={{ color: "var(--on-night-2)" }}>{x.profile.bestFor[lang]}</span>
                </span>
                <span className="tnum text-[14px] font-black" style={{ direction: "ltr" }}>{x.score}%</span>
                <Go className="size-4 flex-shrink-0" style={{ color: "var(--on-night-2)" }} />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="mt-5 text-[12px] font-medium leading-relaxed" style={{ color: "var(--on-night-2)" }}>
        {he ? `לפי מה שבחרתם: ${said.board} · ${said.dir} · ${said.level}.` : `Based on: ${said.board} · ${said.dir} · ${said.level}.`}
      </div>
      <button
        onClick={onRestart}
        className="mt-1 h-11 flex items-center gap-1.5 text-[13px] font-bold border-0 bg-transparent cursor-pointer underline underline-offset-4"
        style={{ color: "var(--on-night-2)" }}
      >
        <RotateCcw className="size-3.5" />
        {he ? "לענות מחדש" : "Answer again"}
      </button>
    </div>
  );
}

/* ── The flow ── */

const HEADINGS: Record<Lang, { q: string; hint: string }[]> = {
  he: [
    { q: "על מה אתם אוהבים לגלוש?", hint: "הגלשן קובע איזה גל יתאים לכם." },
    { q: "ימינה או שמאלה?",         hint: "לאיזה כיוון אתם אוהבים שהגל נשבר." },
    { q: "איפה אתם בגלישה?",        hint: "כדי שהגל יאתגר, ולא יפחיד." },
  ],
  en: [
    { q: "What do you like to ride?", hint: "The board decides which wave will suit you." },
    { q: "Rights or lefts?",          hint: "Which way you like the wave to break." },
    { q: "Where are you in your surfing?", hint: "So the wave stretches you, and doesn't scare you." },
  ],
};

/**
 * "Recommend for me": board, wave direction, level, then a destination with
 * the reasons spelled out and the next trip there.
 */
export function Quiz({ onClose, onReveal }: { onClose: () => void; onReveal: (destId: string) => void }) {
  const { lang } = useLang();
  const he = lang === "he";
  const today = useToday();
  const [step, setStep] = useState(0);
  const [fwd, setFwd] = useState(true);
  const [answers, setAnswers] = useState<Partial<Answers>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const move = (to: number) => { setFwd(to > step); setStep(to); };

  /** Record an answer, let the choice light up, then move on. */
  const answer = <K extends keyof Answers>(key: K, value: Answers[K]) => {
    setAnswers((a) => ({ ...a, [key]: value }));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => move(step + 1), 280);
  };

  const done = step >= QUESTIONS && answers.board && answers.direction && answers.level;
  const full = done ? (answers as Answers) : null;
  const matches = useMemo(() => (full ? recommend(full, today) : []), [full, today]);

  const Back = he ? ChevronRight : ChevronLeft;
  // "Forward" follows the reading direction.
  const side = (he ? -1 : 1) * (fwd ? 1 : -1);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label={he ? "המלצה על יעד" : "Trip recommendation"}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[95] flex flex-col overflow-hidden"
      style={{ background: "var(--night)", color: "var(--on-night)", direction: he ? "rtl" : "ltr" }}
    >
      {/* Header: back, progress, close */}
      <div
        className="flex items-center gap-3 px-4 flex-shrink-0"
        style={{ paddingTop: "max(18px, calc(env(safe-area-inset-top) + 12px))" }}
      >
        <button
          onClick={() => (step === 0 ? onClose() : move(step - 1))}
          aria-label={he ? "חזרה" : "Back"}
          className="w-11 h-11 rounded-full flex items-center justify-center border-0 cursor-pointer flex-shrink-0"
          style={{ background: "rgba(255,255,255,0.08)", color: "var(--on-night)" }}
        >
          <Back className="size-5" />
        </button>
        <div className="flex-1 flex gap-1.5" aria-hidden="true">
          {Array.from({ length: QUESTIONS }, (_, i) => (
            <div key={i} className="flex-1 h-[4px] rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.12)" }}>
              <div
                className="h-full rounded-full"
                style={{
                  width: step > i ? "100%" : step === i ? "50%" : "0%",
                  background: "var(--coral)",
                  transition: "width 0.5s cubic-bezier(0.22,1,0.36,1)",
                }}
              />
            </div>
          ))}
        </div>
        <button
          onClick={onClose}
          aria-label={he ? "סגור" : "Close"}
          className="w-11 h-11 rounded-full flex items-center justify-center border-0 cursor-pointer flex-shrink-0"
          style={{ background: "rgba(255,255,255,0.08)", color: "var(--on-night)" }}
        >
          <X className="size-5" />
        </button>
      </div>

      {/* Body */}
      <div className="scroll-y flex-1 min-h-0 px-5 pt-6" style={{ paddingBottom: "max(28px, calc(env(safe-area-inset-bottom) + 20px))" }}>
        <div className="w-full max-w-[440px] mx-auto">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={full ? "result" : step}
              initial={{ opacity: 0, x: 36 * side }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -36 * side }}
              transition={{ duration: 0.24, ease: [0.32, 0, 0.24, 1] }}
            >
              {full ? (
                <Result lang={lang} answers={full} matches={matches} today={today} onReveal={onReveal} onRestart={() => { setAnswers({}); move(0); }} />
              ) : (
                <>
                  <div className="label tnum" style={{ color: "var(--coral)" }}>
                    {he ? `שאלה ${step + 1} מתוך ${QUESTIONS}` : `Question ${step + 1} of ${QUESTIONS}`}
                  </div>
                  <h2 className="mt-2.5 text-[clamp(30px,8.6vw,38px)] font-black leading-[1.04] tracking-[-0.04em]">{HEADINGS[lang][step].q}</h2>
                  <p className="mt-2 mb-6 text-[14.5px] font-medium" style={{ color: "var(--on-night-2)" }}>{HEADINGS[lang][step].hint}</p>
                  {step === 0 && <BoardStep lang={lang} value={answers.board} onPick={(v) => answer("board", v)} />}
                  {step === 1 && <DirectionStep lang={lang} value={answers.direction} onPick={(v) => answer("direction", v)} />}
                  {step === 2 && <LevelStep lang={lang} value={answers.level} onPick={(v) => answer("level", v)} />}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
