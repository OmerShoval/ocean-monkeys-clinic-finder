"use client";

import { useLayoutEffect, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { DESTINATIONS, closestDate, closestFirst, wa } from "@/lib/clinics";
import { fromUsdOf, usd } from "@/lib/trips";
import { useToday } from "@/lib/today";
import { useLang } from "@/lib/lang-context";
import { isReturn, useIntro } from "@/lib/intro";
import { REMOTE_COACHING_URL } from "@/lib/links";
import { AskButton, HomeAnswers, bookButton } from "@/components/home-answers";
import { Opening } from "@/components/opening";
import SplitText from "@/components/reactbits/SplitText";

const COPY = {
  he: {
    name: "עומר שובל",
    role: "מאמן גלישה",
    offer: "לגולשים עצמאיים שרוצים באמת להשתפר",
    remoteTitle: "ליווי גלישה מרחוק",
    remoteWhat: "ניתוח וידאו אישי כל שבוע",
    remotePrice: "מ־₪99 לחודש",
    clinicsTitle: "סדנאות וטיולי גלישה",
    clinicsWhat: "סדנה עם לימוד כל יום, לא ריטריט",
    from: "מ־",
    next: "הקרוב",
    book: "להזמנת מקום בטיול",
    ask: "שאלה",
    askMsg: "היי עומר, הגעתי מהאתר ויש לי שאלה 🌊",
  },
  en: {
    name: "Omer Shoval",
    role: "Surf Coach",
    offer: "For independent surfers who really want to improve",
    remoteTitle: "Remote surf coaching",
    remoteWhat: "Personal video analysis every week",
    remotePrice: "From ₪99 a month",
    clinicsTitle: "Surf clinics and trips",
    clinicsWhat: "Learning every day, not just a retreat",
    from: "From ",
    next: "Next",
    book: "Book a trip",
    ask: "Ask me",
    askMsg: "Hi Omer, I came from your website and have a question 🌊",
  },
} as const;

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * The front door. The first screen answers in five seconds: who Omer is, what
 * he gives, what it costs and how to ask. The answers under it (HomeAnswers)
 * take a person the rest of the way. Both doors are plain links: they open in
 * a new tab, get shared and work before the page has finished loading.
 */
export function HomeView({
  clinicsHref, allTripsHref, onTrip, onRecommend,
}: {
  clinicsHref: string;
  allTripsHref: string;
  onTrip: (destinationId: string, clinicId: string) => void;
  onRecommend: () => void;
}) {
  const { lang } = useLang();
  const he = lang === "he";
  const t = COPY[lang];
  const page = useRef<HTMLElement>(null);
  const phase = useIntro();
  const here = phase === "done";
  const back = here && isReturn();
  /** After the opening the page lets the logos land first; coming back home it is just there. */
  const [wait] = useState(phase === "done" ? 0 : 0.3);
  const today = useToday();
  const next = useMemo(() => [...DESTINATIONS].sort(closestFirst(today))[0], [today]);
  const clinicsPrice = `${t.from}${usd(Math.min(...DESTINATIONS.map((d) => fromUsdOf(d) ?? Infinity)))}`;

  // Back from the coaching or Saladita page: the exact spot they left. Phones
  // usually keep the whole page alive; this is for when they do not.
  useLayoutEffect(() => {
    const el = page.current;
    if (!here || !el) return;
    try {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      const top = Number(sessionStorage.getItem("om:top"));
      sessionStorage.removeItem("om:top");
      if (nav?.type === "back_forward" && top) el.scrollTop = top;
    } catch { /* private mode */ }
    const leave = () => { try { sessionStorage.setItem("om:top", String(Math.round(el.scrollTop))); } catch { /* private mode */ } };
    window.addEventListener("pagehide", leave);
    return () => window.removeEventListener("pagehide", leave);
  }, [here]);

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: 24 },
    animate: here ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    transition: back ? { duration: 0 } : { duration: 0.6, delay: delay + wait, ease: EASE },
  });
  const toTrips = () => document.getElementById("trips")?.scrollIntoView({ block: "start", behavior: "smooth" });
  /** The opening moves these; without it they are simply there. */
  const logo = { opacity: here ? 1 : 0 };

  return (
    <main
      ref={page}
      className={`relative h-full ${here ? "scroll-y overflow-x-hidden" : "overflow-hidden"}`}
      style={{ background: "var(--canvas)", direction: he ? "rtl" : "ltr", paddingBottom: "calc(var(--nav-pad) + 16px)" }}
    >
      <Opening phase={phase} page={page} />

      <div className="text-center px-4" style={{ paddingTop: "max(22px, calc(var(--sat) + 14px))" }}>
        <div className="flex items-center justify-center gap-2 h-9" style={{ direction: "ltr", color: "#1e2a33" }} role="img" aria-label="Ocean Athlete">
          <img data-logo="mark" src="/images/brand/ocean-athlete.webp" alt="" className="h-8 w-auto" style={logo} />
          <span data-logo="word" className="text-[21px] leading-none tracking-[0.08em] whitespace-nowrap pt-[3px]" style={{ ...logo, fontFamily: "var(--font-bebas)" }}>
            OCEAN ATHLETE
          </span>
        </div>
        <h1 className="home-title mt-3 font-black" style={{ lineHeight: 1, letterSpacing: "-0.04em", color: "var(--ink)" }}>
          <TitleLine text={t.name} show={here} wait={wait} still={back} />
          <span style={{ display: "block", fontFamily: "HeeboLine, var(--font-heebo), sans-serif", WebkitTextStroke: "var(--home-stroke) var(--ink)", color: "transparent" }}>
            <TitleLine text={t.role} show={here} wait={wait} still={back} />
          </span>
        </h1>
        <motion.p {...rise(0.15)} className="mt-2 text-[14px] font-bold" style={{ color: "var(--ink-muted)" }}>
          {t.offer}
        </motion.p>
      </div>

      <div className="home-doors w-full max-w-[1080px] mx-auto px-4 mt-4 lg:mt-6">
        <motion.div {...rise(0.1)} className="min-w-0 min-h-0">
          <Door
            href={REMOTE_COACHING_URL}
            title={t.remoteTitle}
            what={t.remoteWhat}
            note={t.remotePrice}
            image="/images/home/remote-wave.webp"
            imageClass="object-[60%_38%]"
            he={he}
          />
        </motion.div>
        <motion.div {...rise(0.2)} className="min-w-0 min-h-0">
          <Door
            href={clinicsHref}
            title={t.clinicsTitle}
            what={t.clinicsWhat}
            note={today && next ? `${clinicsPrice} · ${t.next}: ${closestDate(next, today, lang).replace(/,? 20\d\d$/, "")}` : clinicsPrice}
            image="/images/home/clinic-group.webp"
            imageClass="object-[50%_38%]"
            he={he}
          />
        </motion.div>
      </div>

      <motion.div {...rise(0.3)} className="w-full max-w-[1080px] mx-auto px-4 mt-3 flex justify-center gap-2.5">
        <button onClick={toTrips} className={`${bookButton} flex-1 max-w-[320px] h-12 text-[16px]`}>{t.book}</button>
        <AskButton href={wa(t.askMsg)}>{t.ask}</AskButton>
      </motion.div>

      <div className="flex items-center justify-center gap-6 h-8 mt-3.5" style={{ direction: "ltr" }}>
        <div data-logo="slb" className="flex items-center gap-2" style={logo}>
          <img src="/images/brand/surf-life-book.webp" alt="" className="size-8" />
          <span className="text-[13.5px] font-extrabold tracking-[-0.02em] whitespace-nowrap" style={{ color: "var(--ink)" }}>Surf Life Book</span>
        </div>
        <img data-logo="om" src="/images/brand/ocean-monkeys.svg" alt="Ocean Monkeys" width={135} height={32} className="h-8 w-auto" style={logo} />
      </div>

      <motion.div {...rise(0.35)}>
        <HomeAnswers today={today} allTripsHref={allTripsHref} onTrip={onTrip} onRecommend={onRecommend} />
      </motion.div>
    </main>
  );
}

/** A line of the title. It is in the page from the start and blurs in once the opening is over. */
function TitleLine({ text, show, wait, still }: { text: string; show: boolean; wait: number; still: boolean }) {
  const [shown, setShown] = useState(wait === 0);
  useEffect(() => {
    if (!show || shown) return;
    const id = setTimeout(() => setShown(true), wait * 1000);
    return () => clearTimeout(id);
  }, [show, shown, wait]);
  if (still) return <span className="block">{text}</span>;
  if (!shown) return <span className="block invisible">{text}</span>;
  return <SplitText tag="span" text={text} splitType="words" effect="blur" trigger="load" delay={90} duration={0.8} className="!block" />;
}

/** One of the two ways in. Same size, same weight, so neither one is "the" door. */
function Door({
  href, title, what, note, image, imageClass, he,
}: {
  href: string;
  title: string;
  /** What you get, in one line. */
  what: string;
  /** What it costs, in the clinics' own status pill. */
  note: string;
  image: string;
  imageClass: string;
  he: boolean;
}) {
  const Go = he ? ArrowLeft : ArrowRight;
  return (
    <a
      href={href}
      className="group relative flex h-full flex-col justify-end overflow-hidden rounded-3xl no-underline outline-none transition-transform duration-200 active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-[var(--ink-faint)]"
      style={{ color: "#fff", background: "var(--night)", boxShadow: "0 14px 34px rgba(0,0,0,0.18)" }}
    >
      <img
        src={image}
        alt=""
        className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${imageClass}`}
      />
      <span
        className="absolute inset-0"
        style={{ background: "linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.5) 46%, rgba(0,0,0,0) 84%)" }}
      />
      <span
        className="absolute top-3 end-3 w-8 h-8 rounded-full flex items-center justify-center"
        style={{ background: "rgba(255,255,255,0.92)", color: "var(--ink)" }}
      >
        <Go className="size-4" strokeWidth={2.6} />
      </span>
      <span className="relative flex flex-col items-start gap-1.5 lg:gap-2.5 p-3.5 lg:p-6">
        <span className="text-[24px] lg:text-[32px] font-black leading-[1.05] tracking-[-0.035em] text-balance">{title}</span>
        <span className="-mt-1 text-[14px] lg:text-[17px] font-bold leading-tight">{what}</span>
        <span
          className="tnum inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[12px] lg:text-[13px] font-extrabold whitespace-nowrap"
          style={{ background: "var(--ink)", color: "var(--canvas)" }}
        >
          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "var(--coral)" }} />
          {note}
        </span>
      </span>
    </a>
  );
}
