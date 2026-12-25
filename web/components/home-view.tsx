"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { DESTINATIONS, closestDate, closestFirst } from "@/lib/clinics";
import { useToday } from "@/lib/today";
import { useLang } from "@/lib/lang-context";
import { REMOTE_COACHING_URL } from "@/lib/links";
import SplitText from "@/components/reactbits/SplitText";

const COPY = {
  he: {
    name: "עומר שובל",
    role: "מאמן גלישה",
    offer: "ליווי מרחוק וסדנאות",
    photo: "עומר שובל גולש",
    remoteTitle: "ליווי גלישה מרחוק",
    remoteNote: "ניתוח אישי כל שבוע",
    clinicsTitle: "סדנאות גלישה",
    clinicsNote: "גולשים יחד בעולם",
    next: "הקרובה",
  },
  en: {
    name: "Omer Shoval",
    role: "Surf Coach",
    offer: "Remote coaching and clinics",
    photo: "Omer Shoval surfing",
    remoteTitle: "Remote surf coaching",
    remoteNote: "Weekly analysis",
    clinicsTitle: "Surf clinics",
    clinicsNote: "Around the world",
    next: "Next",
  },
} as const;

const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * The front door: who Omer is, and the two ways to surf with him. It is built
 * on the globe screen's own skeleton (title, circle, picker, nav), so walking
 * into the clinics turns his photo into the globe instead of changing sites.
 * Both doors are plain links: they open in a new tab, get shared and work
 * before the page has finished loading.
 */
export function HomeView({ clinicsHref }: { clinicsHref: string }) {
  const { lang } = useLang();
  const he = lang === "he";
  const t = COPY[lang];
  const still = useReducedMotion();
  const today = useToday();
  const next = useMemo(() => [...DESTINATIONS].sort(closestFirst(today))[0], [today]);

  const rise = (delay: number) => ({
    initial: still ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: EASE },
  });

  return (
    <main
      className="h-full flex flex-col overflow-hidden"
      style={{ background: "var(--canvas)", direction: he ? "rtl" : "ltr", paddingBottom: "calc(var(--nav-pad) + 8px)" }}
    >
      <div className="relative z-10 text-center px-4 pointer-events-none" style={{ paddingTop: "max(52px, calc(var(--sat) + 40px))" }}>
        <h1 className="home-title font-black" style={{ lineHeight: 1, letterSpacing: "-0.04em", color: "var(--ink)" }}>
          <SplitText tag="span" text={t.name} splitType="words" effect="blur" trigger="load" delay={90} duration={0.9} className="!block" />
          <span style={{ display: "block", WebkitTextStroke: "var(--home-stroke) var(--ink)", color: "transparent" }}>
            <SplitText tag="span" text={t.role} splitType="words" effect="blur" trigger="load" delay={90} duration={0.9} className="!block" />
          </span>
        </h1>
        <motion.p {...rise(0.35)} className="mt-2.5 text-[14px] font-bold" style={{ color: "var(--ink-muted)" }}>
          {t.offer}
        </motion.p>
      </div>

      <div className="home-grid flex-1 min-h-0 w-full max-w-[1180px] mx-auto px-4 lg:px-8">
        <div className="home-circle-cell relative min-h-0 flex items-center justify-center" style={{ gridArea: "circle" }}>
          <div
            className="home-circle absolute rounded-full pointer-events-none"
            style={{
              background: "radial-gradient(circle, rgba(40,90,255,0.22) 0%, rgba(20,50,200,0.1) 55%, transparent 78%)",
              filter: "blur(32px)",
              scale: 1.15,
            }}
          />
          <motion.div
            className="home-circle relative rounded-full overflow-hidden"
            initial={still ? false : { opacity: 0, scale: 0.82 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.1, ease: EASE }}
          >
            <img src="/images/home/omer-circle.webp" alt={t.photo} fetchPriority="high" className="home-drift w-full h-full object-cover" />
          </motion.div>
        </div>

        <motion.div {...rise(0.3)} className="min-w-0" style={{ gridArea: "remote" }}>
          <Door
            href={REMOTE_COACHING_URL}
            title={t.remoteTitle}
            note={t.remoteNote}
            image="/images/home/remote-wave.webp"
            imageClass="object-[52%_50%]"
            he={he}
          />
        </motion.div>
        <motion.div {...rise(0.38)} className="min-w-0" style={{ gridArea: "clinics" }}>
          <Door
            href={clinicsHref}
            title={t.clinicsTitle}
            note={today && next ? `${t.next}: ${closestDate(next, today, lang).replace(/,? 20\d\d$/, "")}` : t.clinicsNote}
            image="/images/home/clinic-group.webp"
            imageClass="object-[36%_50%]"
            he={he}
          />
        </motion.div>
      </div>
    </main>
  );
}

/** One of the two ways in. Same size, same weight, so neither one is "the" door. */
function Door({
  href, title, note, image, imageClass, he,
}: {
  href: string;
  title: string;
  /** One short line in the clinics' own status pill. */
  note: string;
  image: string;
  imageClass: string;
  he: boolean;
}) {
  const Go = he ? ArrowLeft : ArrowRight;
  return (
    <a
      href={href}
      className="home-door group relative flex flex-col justify-end overflow-hidden rounded-3xl no-underline outline-none transition-transform duration-200 active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-[var(--ink-faint)]"
      style={{ color: "#fff", background: "var(--night)", boxShadow: "0 14px 34px rgba(0,0,0,0.18)" }}
    >
      <img
        src={image}
        alt=""
        className={`absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${imageClass}`}
      />
      <span
        className="absolute inset-0"
        style={{ background: "linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.42) 38%, rgba(0,0,0,0) 66%)" }}
      />
      <span
        className="absolute top-3 end-3 w-8 h-8 rounded-full flex items-center justify-center"
        style={{ background: "rgba(255,255,255,0.92)", color: "var(--ink)" }}
      >
        <Go className="size-4" strokeWidth={2.6} />
      </span>
      <span className="relative flex flex-col items-start gap-2 p-3 lg:p-5">
        <span className="text-[18px] min-[360px]:text-[19px] min-[390px]:text-[21px] lg:text-[28px] font-black leading-[1.05] tracking-[-0.035em] text-balance">{title}</span>
        <span
          className="tnum inline-flex items-center gap-1.5 rounded-full px-2 min-[360px]:px-2.5 py-1 text-[10.5px] min-[360px]:text-[11.5px] lg:text-[13px] font-extrabold whitespace-nowrap"
          style={{ background: "var(--ink)", color: "var(--canvas)" }}
        >
          <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "var(--coral)" }} />
          {note}
        </span>
      </span>
    </a>
  );
}
