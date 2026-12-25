"use client";

import { useMemo, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import {
  DESTINATIONS, clinicsOf, closestDate, closestFirst, isJoinable, statusText, wa, type Destination,
} from "@/lib/clinics";
import { APP_URL, REMOTE_COACHING_URL } from "@/lib/links";
import { useLang } from "@/lib/lang-context";

const COPY = {
  he: {
    trips: "לאן ומתי?",
    tripsNote: "המחיר לגולש, לא כולל טיסה",
    soonPrice: "מחיר בקרוב",
    from: "מ־",
    prebook: "הרשמה מוקדמת",
    unsure: "לא בטוחים מה מתאים? 3 שאלות ויש המלצה",
    all: "כל היעדים",
    gives: "מה מקבלים ממני?",
    proof: "48 סדנאות בעולם, יותר מ־3,000 ניתוחי וידאו",
    remote: "ליווי מרחוק",
    remotePrice: "מ־₪99 לחודש",
    remoteList: ["ניתוח וידאו אישי כל שבוע", "דבר אחד לעבוד עליו, ואיך להרגיש אותו", "תוכנית אישית באפליקציה"],
    remoteGo: "איך זה עובד",
    trip: "סדנה או טיול",
    tripList: ["אני במים איתכם, עם פידבק תוך כדי", "ניתוח וידאו כל יום", "צילום מקצועי, לינה והסעות"],
    tripGo: "לשאול על טיול",
    back: "כבר גלשת איתי?",
    app: "כניסה לאפליקציה",
    again: "מה הטיול הבא?",
    contact: "רוצים להמשיך?",
    contactNote: "כתבו לי איפה אתם בגלישה ומה בא לכם. נמצא יחד מה מתאים.",
    write: "לכתוב לעומר בוואטסאפ",
    msg: "היי עומר, הגעתי מהאתר ואשמח להבין מה מתאים לי 🌊",
    tripMsg: "היי עומר, הגעתי מהאתר ואשמח לשמוע על טיולי הגלישה הקרובים 🌊",
    againMsg: "היי עומר, כבר גלשתי איתך ואשמח לשמוע על הטיול הבא 🤙",
  },
  en: {
    trips: "Where and when?",
    tripsNote: "Price per surfer, flight not included",
    soonPrice: "Price soon",
    from: "From ",
    prebook: "Early sign-up",
    unsure: "Not sure what fits? 3 quick questions",
    all: "All destinations",
    gives: "What do you get from me?",
    proof: "48 clinics worldwide, over 3,000 video analyses",
    remote: "Remote coaching",
    remotePrice: "From ₪99 a month",
    remoteList: ["A personal video analysis every week", "One thing to work on, and how it should feel", "Your own plan in the app"],
    remoteGo: "How it works",
    trip: "A clinic or trip",
    tripList: ["Me in the water with you, feedback as you surf", "Video analysis every day", "Pro filming, accommodation and transfers"],
    tripGo: "Ask about a trip",
    back: "Already surfed with me?",
    app: "Open the app",
    again: "What's the next trip?",
    contact: "Ready to go on?",
    contactNote: "Tell me where you are in your surfing and what you want. We'll find what fits.",
    write: "Message Omer on WhatsApp",
    msg: "Hi Omer, I came from your website and want to find what fits me 🌊",
    tripMsg: "Hi Omer, I came from your website and want to hear about the next surf trips 🌊",
    againMsg: "Hi Omer, I've surfed with you before and want to hear about the next trip 🤙",
  },
} as const;

const quietButton =
  "inline-flex items-center justify-center min-h-11 rounded-full px-5 text-[14.5px] font-extrabold no-underline cursor-pointer select-none outline-none transition-transform active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-[var(--ink-faint)]";

/** The one way to reach Omer, the same everywhere on home. */
export function WhatsAppButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex w-full max-w-[420px] items-center justify-center gap-2 h-12 rounded-full px-5 text-[15.5px] font-extrabold no-underline outline-none transition-transform active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-[var(--ink-faint)]"
      style={{ background: "var(--ink)", color: "var(--canvas)" }}
    >
      <MessageCircle className="size-[18px]" strokeWidth={2.4} />
      {children}
    </a>
  );
}

/**
 * The rest of the minute, in the order people ask: where and when, what you
 * get, and how to go on. Someone who already surfs with Omer has a short way too.
 */
export function HomeAnswers({
  today, allTripsHref, onTrip, onRecommend,
}: {
  /** "" until the browser says what day it is. */
  today: string;
  allTripsHref: string;
  onTrip: (destinationId: string) => void;
  onRecommend: () => void;
}) {
  const { lang } = useLang();
  const t = COPY[lang];
  // Only what is really on the way: a price is set, or sign-up is open ahead of the dates.
  const trips = useMemo(
    () => (today ? DESTINATIONS.filter((d) => d.fromUsd || clinicsOf(d).some((c) => c.tba)).sort(closestFirst(today)) : []),
    [today],
  );

  return (
    <div className="w-full max-w-[1080px] mx-auto px-4 pt-9 lg:pt-16 flex flex-col gap-11 lg:gap-16">
      <section>
        <Heading note={t.tripsNote}>{t.trips}</Heading>
        <div className="grid gap-2.5 md:grid-cols-2">
          {trips.map((d) => <TripRow key={d.id} d={d} today={today} onOpen={() => onTrip(d.id)} />)}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button onClick={onRecommend} className={`${quietButton} border-0`} style={{ background: "var(--coral)", color: "#1a0d08" }}>{t.unsure}</button>
          <a href={allTripsHref} className={quietButton} style={{ color: "var(--ink)", border: "1.5px solid var(--line)" }}>{t.all}</a>
        </div>
      </section>

      <section>
        <Heading note={t.proof}>{t.gives}</Heading>
        <div className="grid gap-3 md:grid-cols-2">
          <Gives title={t.remote} price={t.remotePrice} list={t.remoteList} go={t.remoteGo} href={REMOTE_COACHING_URL} />
          <Gives title={t.trip} price={`${t.from}$${cheapest()}`} list={t.tripList} go={t.tripGo} href={wa(t.tripMsg)} />
        </div>
      </section>

      <section className="rounded-3xl p-5 lg:p-7 flex flex-col md:flex-row md:items-center md:justify-between gap-4" style={{ background: "var(--canvas-soft)" }}>
        <h2 className="text-[21px] lg:text-[26px] font-black tracking-[-0.03em]">{t.back}</h2>
        <div className="flex flex-wrap gap-2.5">
          <a href={APP_URL} className={quietButton} style={{ background: "var(--surface)", color: "var(--ink)" }}>{t.app}</a>
          <a href={wa(t.againMsg)} target="_blank" rel="noopener noreferrer" className={quietButton} style={{ background: "var(--surface)", color: "var(--ink)" }}>{t.again}</a>
        </div>
      </section>

      <section className="text-center flex flex-col items-center pb-4">
        <Heading note={t.contactNote}>{t.contact}</Heading>
        <WhatsAppButton href={wa(t.msg)}>{t.write}</WhatsAppButton>
      </section>
    </div>
  );
}

const usd = (n: number) => n.toLocaleString("en-US");
const cheapest = () => usd(Math.min(...DESTINATIONS.map((d) => d.fromUsd ?? Infinity)));

function Heading({ children, note }: { children: ReactNode; note: string }) {
  return (
    <div className="text-center mb-4 lg:mb-6">
      <h2 className="text-[30px] lg:text-[42px] font-black leading-[1.05] tracking-[-0.04em]" style={{ color: "var(--ink)" }}>{children}</h2>
      <p className="mt-1.5 text-[14px] lg:text-[16px] font-semibold text-balance" style={{ color: "var(--ink-muted)" }}>{note}</p>
    </div>
  );
}

/** One trip in one glance: where, when, who for, how much. Opens its full sheet. */
function TripRow({ d, today, onOpen }: { d: Destination; today: string; onOpen: () => void }) {
  const { lang } = useLang();
  const he = lang === "he";
  const t = COPY[lang];
  const Go = he ? ChevronLeft : ChevronRight;
  const open = clinicsOf(d).find((c) => isJoinable(c, today));
  const few = open?.spotsLeft != null && open.spotsLeft <= 3;
  return (
    <button
      onClick={onOpen}
      className="flex w-full items-center gap-2.5 rounded-2xl p-3 text-start border-0 cursor-pointer outline-none transition-transform active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-[var(--ink-faint)]"
      style={{ background: "var(--surface)", boxShadow: "0 4px 18px rgba(0,0,0,0.06)", color: "var(--ink)" }}
    >
      <span className="text-[30px] leading-none w-9 text-center flex-shrink-0" aria-hidden>{d.flag}</span>
      <span className="flex-1 min-w-0 flex flex-col gap-0.5">
        <span className="text-[17px] font-black leading-tight tracking-[-0.02em]">{he ? d.countryHe : d.country}</span>
        <span className="tnum text-[13.5px] max-[359px]:text-[13px] font-bold whitespace-nowrap">{closestDate(d, today, lang)}</span>
        <span className="text-[12.5px] font-medium leading-snug text-balance" style={{ color: "var(--ink-muted)" }}>{d.fit?.[lang]}</span>
      </span>
      <span className="flex flex-col items-end gap-1 flex-shrink-0">
        <span className={`tnum font-black whitespace-nowrap ${d.fromUsd ? "text-[17px]" : "text-[13px]"}`}>
          {d.fromUsd ? <>{d.fromPrice && t.from}<bdi>${usd(d.fromUsd)}</bdi></> : t.soonPrice}
        </span>
        <span className="text-[12px] font-extrabold whitespace-nowrap" style={{ color: few ? "var(--full-fg)" : open ? "var(--open-fg)" : "var(--ink-muted)" }}>
          {open ? statusText(open, today, lang) : t.prebook}
        </span>
      </span>
      <Go className="size-4 flex-shrink-0" strokeWidth={2.6} style={{ color: "var(--ink-muted)" }} />
    </button>
  );
}

function Gives({ title, price, list, go, href }: { title: string; price: string; list: readonly string[]; go: string; href: string }) {
  return (
    <div className="rounded-3xl p-5 lg:p-7 flex flex-col" style={{ background: "var(--night)", color: "var(--on-night)" }}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[21px] lg:text-[26px] font-black tracking-[-0.03em]">{title}</h3>
        <span className="tnum text-[15px] lg:text-[17px] font-extrabold whitespace-nowrap">{price}</span>
      </div>
      <ul className="mt-3 mb-5 flex flex-col gap-2 list-none">
        {list.map((line) => (
          <li key={line} className="flex gap-2.5 text-[15px] lg:text-[16px] font-medium leading-snug">
            <span className="mt-[7px] w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "var(--coral)" }} />
            {line}
          </li>
        ))}
      </ul>
      <a href={href} className={`${quietButton} mt-auto self-start`} style={{ background: "var(--canvas)", color: "var(--ink)" }}>{go}</a>
    </div>
  );
}
