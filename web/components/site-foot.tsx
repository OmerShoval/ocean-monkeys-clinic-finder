"use client";

import { useLang } from "@/lib/lang-context";
import { wa } from "@/lib/clinics";
import { APP_URL, REMOTE_COACHING_URL } from "@/lib/links";
import { VIEW_HASH } from "@/lib/view-route";

const COPY = {
  he: {
    who: "עומר שובל, מאמן גלישה", site: "כל האתר", coaching: "ליווי גלישה מרחוק", clinics: "סדנאות גלישה", saladita: "סדנת סאלאדיטה",
    app: "כניסה לאפליקציה", write: "וואטסאפ", slb: "האפליקציה של הליווי", om: "השותפים שלי לסדנאות", msg: "היי עומר, הגעתי מהאתר 🌊",
  },
  en: {
    who: "Omer Shoval, surf coach", site: "The whole site", coaching: "Remote surf coaching", clinics: "Surf clinics", saladita: "Saladita clinic",
    app: "Open the app", write: "WhatsApp", slb: "The coaching app", om: "My partners for the clinics", msg: "Hi Omer, I came from your website 🌊",
  },
} as const;

/** The foot every page of the site shares. Its look, and the same words in the other pages, live under public/. */
export function SiteFoot() {
  const { lang } = useLang();
  const t = COPY[lang];
  return (
    <footer className="foot" style={{ paddingBottom: "calc(var(--nav-pad) + 24px)" }}>
      <div className="mark" role="img" aria-label="Ocean Athlete">
        <img src="/images/brand/ocean-athlete.webp" alt="" />
        <b>OCEAN ATHLETE</b>
      </div>
      <p>{t.who}</p>
      <nav aria-label={t.site}>
        <a href={REMOTE_COACHING_URL}>{t.coaching}</a>
        <a href={VIEW_HASH.destinations}>{t.clinics}</a>
        <a href="/saladita">{t.saladita}</a>
        <a href={APP_URL} target="_blank" rel="noopener noreferrer">{t.app}</a>
        <a href={wa(t.msg)} target="_blank" rel="noopener noreferrer">{t.write}</a>
      </nav>
      <ul>
        <li><img src="/images/brand/surf-life-book.webp" alt="" /><span><b>Surf Life Book</b>{t.slb}</span></li>
        <li><img className="om" src="/images/brand/ocean-monkeys.svg" alt="Ocean Monkeys" /><span>{t.om}</span></li>
      </ul>
    </footer>
  );
}
