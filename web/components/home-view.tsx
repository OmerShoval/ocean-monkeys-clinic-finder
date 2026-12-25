"use client";

import { useMemo } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { DESTINATIONS, closestDate, closestFirst } from "@/lib/clinics";
import { useToday } from "@/lib/today";
import { useLang } from "@/lib/lang-context";
import { REMOTE_COACHING_URL } from "@/lib/links";

const COPY = {
  he: {
    name: "עומר שובל",
    role: "מאמן גלישה",
    offer: "ליווי מרחוק וסדנאות",
    remoteTitle: "ליווי גלישה מרחוק",
    remoteBody: "ניתוח אישי כל שבוע, ותדריך ומדיטציה לפני כל סשן",
    clinicsTitle: "סדנאות גלישה",
    clinicsBody: "גולשים יחד במקומות הכי טובים בעולם, עם ניתוח אישי כל יום",
    next: "הקרובה",
  },
  en: {
    name: "Omer Shoval",
    role: "Surf coach",
    offer: "Remote coaching and clinics",
    remoteTitle: "Remote surf coaching",
    remoteBody: "A personal analysis every week, and a briefing before every session",
    clinicsTitle: "Surf clinics",
    clinicsBody: "We surf together in the best places in the world, with a personal analysis every day",
    next: "Next",
  },
} as const;

/**
 * The front door: who Omer is, and the two ways to surf with him. Both doors
 * are plain links, so they open in a new tab, get shared and work before the
 * page has finished loading.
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
    transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <main className="relative h-full scroll-y" style={{ background: "#063e6b", direction: he ? "rtl" : "ltr" }}>
      <img
        src="/images/home/omer-wave.webp"
        alt={he ? "עומר שובל גולש" : "Omer Shoval surfing"}
        fetchPriority="high"
        className="home-photo fixed inset-0 w-full h-full object-cover object-[64%_50%] lg:object-[50%_62%]"
      />

      <div
        className="relative min-h-full flex flex-col justify-between gap-20 mx-auto w-full max-w-[1180px] px-4 lg:px-8"
        style={{
          paddingTop: "max(76px, calc(var(--sat) + 68px))",
          paddingBottom: "max(18px, calc(var(--sab) + 12px))",
        }}
      >
        <motion.div {...rise(0.05)} style={{ color: "var(--ink)" }}>
          <h1 className="font-black tracking-[-0.045em]">
            <span className={`block leading-[0.95] ${he ? "text-[clamp(52px,17vw,104px)]" : "text-[clamp(44px,14.4vw,104px)]"}`}>{t.name}</span>
            <span className="block mt-2 text-[clamp(27px,7.6vw,44px)] leading-[1.05] tracking-[-0.035em]">{t.role}</span>
          </h1>
          <p className="mt-1.5 text-[clamp(18px,5vw,25px)] font-bold tracking-[-0.02em]">{t.offer}</p>
        </motion.div>

        <div className="grid gap-3 md:grid-cols-2 lg:gap-5">
          <motion.div {...rise(0.18)}>
            <Door
              href={REMOTE_COACHING_URL}
              title={t.remoteTitle}
              body={t.remoteBody}
              image="/images/home/app-before-after.webp"
              imageClass="object-top"
              he={he}
            />
          </motion.div>
          <motion.div {...rise(0.26)}>
            <Door
              href={clinicsHref}
              title={t.clinicsTitle}
              body={t.clinicsBody}
              note={today && next ? [`${t.next}: ${he ? next.countryHe : next.country}`, closestDate(next, today, lang)] : undefined}
              image="/images/home/clinic-group.webp"
              imageClass="object-[42%_50%]"
              he={he}
            />
          </motion.div>
        </div>
      </div>
    </main>
  );
}

/** One of the two ways in. Same size, same weight, so neither one is "the" door. */
function Door({
  href, title, body, note, image, imageClass, he,
}: {
  href: string;
  title: string;
  body: string;
  /** Live lines beside the arrow, such as the next clinic and its date. */
  note?: string[];
  image: string;
  imageClass: string;
  he: boolean;
}) {
  const Go = he ? ArrowLeft : ArrowRight;
  return (
    <a
      href={href}
      className="group flex h-full min-h-[152px] lg:min-h-[196px] overflow-hidden rounded-[28px] no-underline outline-none transition-transform duration-200 active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-white"
      style={{ background: "var(--canvas)", color: "var(--ink)", boxShadow: "0 18px 50px rgba(0,20,40,0.35)" }}
    >
      <span className="flex-1 min-w-0 flex flex-col p-4 lg:p-6">
        <span className="text-[22px] lg:text-[30px] font-black leading-[1.05] tracking-[-0.035em]">{title}</span>
        <span className="mt-1.5 text-[14px] lg:text-[16px] font-medium leading-[1.35]" style={{ color: "var(--ink-2)" }}>{body}</span>
        <span className="mt-auto pt-2.5 flex items-center gap-2.5">
          <span
            className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-110"
            style={{ background: "var(--ink)", color: "var(--canvas)" }}
          >
            <Go className="size-[18px]" strokeWidth={2.6} />
          </span>
          {note && (
            <span className="tnum text-[12.5px] lg:text-[14px] font-bold leading-tight" style={{ color: "var(--coral-hover)" }}>
              {note.map((line) => <span key={line} className="block whitespace-nowrap">{line}</span>)}
            </span>
          )}
        </span>
      </span>
      <span className="relative w-[34%] lg:w-[40%] flex-shrink-0 overflow-hidden">
        <img src={image} alt="" className={`absolute inset-0 w-full h-full object-cover ${imageClass}`} />
      </span>
    </a>
  );
}
