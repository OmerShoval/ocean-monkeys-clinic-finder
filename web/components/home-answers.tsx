"use client";

import { useMemo, type ReactNode } from "react";
import { Check, ChevronLeft, ChevronRight, MessageCircle } from "lucide-react";
import {
  CLINICS, DESTINATIONS, clinicsOf, closestDate, closestFirst, destinationOf, isJoinable, statusText, wa,
  type Clinic, type Destination,
} from "@/lib/clinics";
import { factsOf, fromUsdOf, usd } from "@/lib/trips";
import { APP_URL, REMOTE_COACHING_URL } from "@/lib/links";
import { useLang } from "@/lib/lang-context";

const COPY = {
  he: {
    trips: "הסדנאות הקרובות",
    tripsNote: "המחיר לגולש, לא כולל טיסה. מקומות ומחירים מתעדכנים כל יום.",
    soonest: "הכי קרובה",
    noFlight: "לא כולל טיסה",
    book: "להזמנת מקום",
    details: "כל הפרטים",
    from: "מ־",
    later: "מתכננים שנה קדימה?",
    laterNote: "שומרים מקום עכשיו, התאריך המדויק מגיע בהמשך",
    laterDates: "הרשמה מוקדמת",
    unsure: "לא בטוחים מה מתאים? 3 שאלות ויש המלצה",
    all: "כל היעדים",
    promise: "אכפת לי יותר מכולם, ואני אעשה יותר מכולם. אני איתכם במאה אחוז, בכל מצב.",
    promiseBy: "עומר",
    gives: "מה מקבלים ממני?",
    proof: "48 סדנאות בעולם, יותר מ־3,000 ניתוחי וידאו",
    trip: "סדנת גלישה",
    tripFor: "למי שכבר גולש לבד ורוצה להשתפר, ללמוד ולחיות גלישה כל יום",
    tripList: ["אני במים איתכם, עם פידבק תוך כדי", "צילום מקצועי וניתוחי וידאו אישיים", "לינה, הסעות והגלים הנכונים. הכול מסודר"],
    tripGo: "לסדנאות הקרובות",
    remote: "ליווי גלישה מרחוק",
    remotePrice: "מ־₪99 לחודש",
    remoteFor: "למי שרוצה להתחייב לתהליך שמשנה את הגלישה, בים או בבריכת הגלים",
    remoteList: ["ניתוח וידאו אישי כל שבוע", "דבר אחד לעבוד עליו, ואיך להרגיש אותו", "תוכנית אישית באפליקציה"],
    remoteGo: "איך זה עובד",
    back: "כבר גלשתם איתי?",
    app: "כניסה לאפליקציה",
    again: "מה הסדנה הבאה?",
    contact: "רוצים להמשיך?",
    contactNote: "כתבו לי איפה אתם בגלישה, ונמצא יחד מה מתאים.",
    write: "לכתוב לי בוואטסאפ",
    msg: "היי עומר, הגעתי מהאתר ואשמח להבין מה מתאים לי 🌊",
    againMsg: "היי עומר, כבר גלשתי איתך ואשמח לשמוע על הסדנה הבאה 🤙",
  },
  en: {
    trips: "Next clinics",
    tripsNote: "Price per surfer, flight not included. Places and prices are updated daily.",
    soonest: "Soonest",
    noFlight: "flight not included",
    book: "Book your spot",
    details: "All the details",
    from: "From ",
    later: "Planning a year ahead?",
    laterNote: "Hold your place now, the exact date follows",
    laterDates: "Early sign-up",
    unsure: "Not sure what fits? 3 quick questions",
    all: "All destinations",
    promise: "I care more than anyone else, and I'll do more than anyone else. I'm 100% there for you, in any situation.",
    promiseBy: "Omer",
    gives: "What do you get from me?",
    proof: "48 clinics worldwide, over 3,000 video analyses",
    trip: "A surf clinic",
    tripFor: "For people who already surf by themselves and want to improve, learn and live surfing every day",
    tripList: ["Me in the water with you, feedback as you surf", "Pro filming and personal video analysis", "Accommodation, transfers and the right waves. All sorted"],
    tripGo: "See the next clinics",
    remote: "Remote surf coaching",
    remotePrice: "From ₪99 a month",
    remoteFor: "For people ready to commit to something that changes their surfing, in the sea or the wave pool",
    remoteList: ["A personal video analysis every week", "One thing to work on, and how it should feel", "Your own plan in the app"],
    remoteGo: "How it works",
    back: "Already surfed with me?",
    app: "Open the app",
    again: "What's the next clinic?",
    contact: "Ready to go on?",
    contactNote: "Tell me where you are in your surfing and what you want. We'll find what fits.",
    write: "Message Omer on WhatsApp",
    msg: "Hi Omer, I came from your website and want to find what fits me 🌊",
    againMsg: "Hi Omer, I've surfed with you before and want to hear about the next clinic 🤙",
  },
} as const;

const press =
  "inline-flex items-center justify-center rounded-full font-extrabold no-underline cursor-pointer select-none outline-none transition-transform active:scale-[0.97] focus-visible:ring-4 focus-visible:ring-[var(--ink-faint)]";
const quietButton = `${press} min-h-11 px-5 text-[14.5px]`;
/** Booking is the one thing on the page that wears this colour. */
export const bookButton = `${press} border-0 px-5 bg-[var(--coral)] text-[var(--on-coral)]`;

/** A question, always one tap away and never louder than booking. */
export function AskButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`${press} h-12 px-5 gap-2 text-[15.5px]`} style={{ background: "var(--ink)", color: "var(--canvas)" }}>
      <MessageCircle className="size-[18px]" strokeWidth={2.4} />
      {children}
    </a>
  );
}

/**
 * The rest of the minute, in the order people ask: where, when and how much
 * (with booking right there), next year, why Omer, what you get, and how to
 * write to him. Someone who already surfs with Omer has a short way too.
 */
export function HomeAnswers({
  today, allTripsHref, onTrip, onRecommend,
}: {
  /** "" until the browser says what day it is. */
  today: string;
  allTripsHref: string;
  onTrip: (destinationId: string, clinicId: string) => void;
  onRecommend: () => void;
}) {
  const { lang } = useLang();
  const t = COPY[lang];
  const he = lang === "he";
  /** Every date with room, soonest first. */
  const trips = useMemo(
    () => (today ? CLINICS.filter((c) => isJoinable(c, today) && factsOf(c)).sort((a, b) => a.start.localeCompare(b.start)) : []),
    [today],
  );
  /** Places with no open date right now: their next season. */
  const later = useMemo(
    () => (today ? DESTINATIONS.filter((d) => !clinicsOf(d).some((c) => isJoinable(c, today))).sort(closestFirst(today)) : []),
    [today],
  );
  const open = (c: Clinic) => onTrip(destinationOf(c.id)!.id, c.id);
  const [first, ...rest] = trips;

  return (
    <div className="w-full max-w-[1080px] mx-auto px-4 pt-9 lg:pt-16 flex flex-col gap-11 lg:gap-16">
      <section id="trips" style={{ scrollMarginTop: 28 }}>
        <Heading note={t.tripsNote}>{t.trips}</Heading>
        <div className="grid gap-2.5 md:grid-cols-2 md:gap-4 md:items-start">
          {first && <FirstTrip c={first} today={today} onOpen={() => open(first)} />}
          <div className="grid gap-2.5">
            {rest.map((c) => <TripRow key={c.id} c={c} today={today} onOpen={() => open(c)} />)}
          </div>
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          <button onClick={onRecommend} className={`${quietButton} border-0`} style={{ background: "var(--ink)", color: "var(--canvas)" }}>{t.unsure}</button>
          <a href={allTripsHref} className={quietButton} style={{ color: "var(--ink)", border: "1.5px solid var(--line)" }}>{t.all}</a>
        </div>
      </section>

      {later.length > 0 && (
        <section>
          <Heading note={t.laterNote}>{t.later}</Heading>
          <div className="grid gap-2.5 md:grid-cols-3">
            {later.map((d) => {
              const price = fromUsdOf(d);
              return (
                <Row
                  key={d.id}
                  flag={d.flag}
                  title={he ? d.countryHe : d.country}
                  when={closestDate(d, today, lang)}
                  fit={d.fit?.[lang]}
                  price={price ? <>{d.fromPrice && t.from}<bdi>{usd(price)}</bdi></> : null}
                  note={t.laterDates}
                  noteColor="var(--ink-muted)"
                  onOpen={() => onTrip(d.id, d.clinicIds[0])}
                />
              );
            })}
          </div>
        </section>
      )}

      <figure className="text-center mx-auto max-w-[760px]">
        <blockquote className="text-[27px] lg:text-[40px] font-black leading-[1.14] tracking-[-0.035em] text-balance" style={{ color: "var(--ink)" }}>{t.promise}</blockquote>
        <figcaption className="mt-3 text-[15px] font-bold" style={{ color: "var(--ink-muted)" }}>{t.promiseBy}</figcaption>
      </figure>

      <section>
        <Heading note={t.proof}>{t.gives}</Heading>
        <div className="grid gap-3 md:grid-cols-2">
          <Gives
            title={t.trip}
            price={trips.length ? `${t.from}${usd(Math.min(...trips.map((c) => factsOf(c)!.usd)))}` : ""}
            who={t.tripFor}
            list={t.tripList}
            go={t.tripGo}
            onGo={() => document.getElementById("trips")?.scrollIntoView({ block: "start", behavior: "smooth" })}
          />
          <Gives title={t.remote} price={t.remotePrice} who={t.remoteFor} list={t.remoteList} go={t.remoteGo} href={REMOTE_COACHING_URL} />
        </div>
      </section>

      <section className="rounded-3xl p-5 lg:p-7 flex flex-col md:flex-row md:items-center md:justify-between gap-4" style={{ background: "var(--canvas-soft)" }}>
        <h2 className="text-[21px] lg:text-[26px] font-black tracking-[-0.03em]">{t.back}</h2>
        <div className="flex flex-wrap gap-2.5">
          <a href={APP_URL} target="_blank" rel="noopener noreferrer" className={quietButton} style={{ background: "var(--surface)", color: "var(--ink)" }}>{t.app}</a>
          <a href={wa(t.againMsg)} target="_blank" rel="noopener noreferrer" className={quietButton} style={{ background: "var(--surface)", color: "var(--ink)" }}>{t.again}</a>
        </div>
      </section>

      <section className="text-center flex flex-col items-center pb-4">
        <Heading note={t.contactNote}>{t.contact}</Heading>
        <AskButton href={wa(t.msg)}>{t.write}</AskButton>
      </section>
    </div>
  );
}

function Heading({ children, note }: { children: ReactNode; note: string }) {
  return (
    <div className="text-center mb-4 lg:mb-6">
      <h2 className="text-[30px] lg:text-[42px] font-black leading-[1.05] tracking-[-0.04em]" style={{ color: "var(--ink)" }}>{children}</h2>
      <p className="mt-1.5 text-[14px] lg:text-[16px] font-semibold text-balance" style={{ color: "var(--ink-muted)" }}>{note}</p>
    </div>
  );
}

const seatsColor = (c: Clinic) => (c.spotsLeft != null && c.spotsLeft <= 3 ? "var(--full-fg)" : "var(--open-fg)");

/** The soonest trip with room, told in full: enough to decide and book without another tap. */
function FirstTrip({ c, today, onOpen }: { c: Clinic; today: string; onOpen: () => void }) {
  const { lang } = useLang();
  const he = lang === "he";
  const t = COPY[lang];
  const d = destinationOf(c.id)!;
  const facts = factsOf(c)!;
  return (
    <article className="overflow-hidden rounded-3xl" style={{ background: "var(--surface)", boxShadow: "0 10px 30px rgba(0,0,0,0.09)", color: "var(--ink)" }}>
      <div className="relative h-[168px] lg:h-[210px]">
        <img src={c.image} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <span className="absolute inset-0" style={{ background: "linear-gradient(to top, rgba(0,0,0,0.78) 0%, rgba(0,0,0,0) 75%)" }} />
        <span className="absolute top-3 start-3 rounded-full px-3 py-1 text-[12.5px] font-extrabold" style={{ background: "var(--surface)", color: "var(--ink)" }}>{t.soonest}</span>
        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <h3 className="text-[28px] font-black leading-none tracking-[-0.035em]">{d.flag} {he ? d.countryHe : d.country}</h3>
          <p className="tnum mt-1.5 text-[15px] font-bold">{he ? c.datesHe : c.dates}</p>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-baseline justify-between gap-3">
          <span className="flex items-baseline gap-1.5">
            <bdi className="tnum text-[25px] font-black leading-none tracking-[-0.03em]">{usd(facts.usd)}</bdi>
            <span className="text-[13px] font-semibold" style={{ color: "var(--ink-muted)" }}>{t.noFlight}</span>
          </span>
          <span className="text-[14px] font-extrabold whitespace-nowrap" style={{ color: seatsColor(c) }}>{statusText(c, today, lang)}</span>
        </div>
        <ul className="mt-3 flex flex-col gap-1.5 list-none">
          {facts.included.slice(0, 4).map((l) => (
            <li key={l.en} className="flex gap-2 text-[14.5px] font-medium leading-snug">
              <Check className="size-4 mt-[2px] flex-shrink-0" strokeWidth={3} style={{ color: "var(--open-fg)" }} />
              {l[lang]}
            </li>
          ))}
        </ul>
        <div className="mt-4 flex gap-2.5">
          {facts.book && <a href={facts.book} {...(facts.own ? {} : { target: "_blank", rel: "noopener noreferrer" })} className={`${bookButton} flex-1 h-12 text-[16px]`}>{t.book}</a>}
          <button onClick={onOpen} className={`${press} h-12 px-5 text-[15px] bg-transparent`} style={{ color: "var(--ink)", border: "1.5px solid var(--line)" }}>{t.details}</button>
        </div>
      </div>
    </article>
  );
}

/** One date in one glance: where, when, who for, how much. Opens its full sheet. */
function TripRow({ c, today, onOpen }: { c: Clinic; today: string; onOpen: () => void }) {
  const { lang } = useLang();
  const he = lang === "he";
  const d: Destination = destinationOf(c.id)!;
  return (
    <Row
      flag={d.flag}
      title={he ? d.countryHe : d.country}
      when={(he ? c.datesHe : c.dates).replace(/,? 20\d\d$/, "")}
      fit={d.fit?.[lang]}
      price={<>{factsOf(c)!.own && COPY[lang].from}<bdi>{usd(factsOf(c)!.usd)}</bdi></>}
      note={statusText(c, today, lang)}
      noteColor={seatsColor(c)}
      onOpen={onOpen}
    />
  );
}

function Row({
  flag, title, when, fit, price, note, noteColor, onOpen,
}: {
  flag: string; title: string; when: string; fit?: string; price: ReactNode; note: string; noteColor: string; onOpen: () => void;
}) {
  const { lang } = useLang();
  const Go = lang === "he" ? ChevronLeft : ChevronRight;
  return (
    <button
      onClick={onOpen}
      className="flex w-full items-center gap-2.5 rounded-2xl p-3 text-start border-0 cursor-pointer outline-none transition-transform active:scale-[0.98] focus-visible:ring-4 focus-visible:ring-[var(--ink-faint)]"
      style={{ background: "var(--surface)", boxShadow: "0 4px 18px rgba(0,0,0,0.06)", color: "var(--ink)" }}
    >
      <span className="text-[30px] leading-none w-9 text-center flex-shrink-0" aria-hidden>{flag}</span>
      <span className="flex-1 min-w-0 flex flex-col gap-0.5">
        <span className="text-[17px] font-black leading-tight tracking-[-0.02em]">{title}</span>
        <span className="tnum text-[13.5px] max-[359px]:text-[12.5px] font-bold leading-snug">{when}</span>
        {fit && <span className="text-[12.5px] font-medium leading-snug text-balance" style={{ color: "var(--ink-muted)" }}>{fit}</span>}
      </span>
      <span className="flex flex-col items-end gap-1 flex-shrink-0">
        {price && <span className="tnum text-[17px] font-black whitespace-nowrap">{price}</span>}
        <span className="text-[12px] font-extrabold whitespace-nowrap" style={{ color: noteColor }}>{note}</span>
      </span>
      <Go className="size-4 flex-shrink-0" strokeWidth={2.6} style={{ color: "var(--ink-muted)" }} />
    </button>
  );
}

function Gives({
  title, price, who, list, go, href, onGo,
}: {
  title: string; price: string; who: string; list: readonly string[]; go: string; href?: string; onGo?: () => void;
}) {
  const button = `${quietButton} mt-auto self-start border-0 bg-[var(--canvas)] text-[var(--ink)]`;
  return (
    <div className="rounded-3xl p-5 lg:p-7 flex flex-col" style={{ background: "var(--night)", color: "var(--on-night)" }}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[21px] lg:text-[26px] font-black tracking-[-0.03em]">{title}</h3>
        <span className="tnum text-[15px] lg:text-[17px] font-extrabold whitespace-nowrap">{price}</span>
      </div>
      <p className="mt-2 text-[15px] lg:text-[16px] font-bold leading-snug" style={{ color: "var(--coral)" }}>{who}</p>
      <ul className="mt-3 mb-5 flex flex-col gap-2 list-none">
        {list.map((line) => (
          <li key={line} className="flex gap-2.5 text-[15px] lg:text-[16px] font-medium leading-snug">
            <span className="mt-[7px] w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: "var(--coral)" }} />
            {line}
          </li>
        ))}
      </ul>
      {href ? <a href={href} className={button}>{go}</a> : <button onClick={onGo} className={button}>{go}</button>}
    </div>
  );
}
