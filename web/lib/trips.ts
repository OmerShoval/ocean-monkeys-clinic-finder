import { CLINICS, type Clinic, type Destination } from "@/lib/clinics";

type Line = { he: string; en: string };

/** What a trip costs and what that covers, as its own sign-up form says it. */
export interface TripFacts {
  /** Dollars per surfer. The flight is never in it. */
  usd: number;
  included: Line[];
  notIncluded: Line[];
  /** For trips sold by Ocean Monkeys: their page and their sign-up form. */
  page?: string;
  book?: string;
  /** Omer's own clinic: `book` is its page on this site, and `usd` is the lowest price on it. */
  own?: boolean;
}

const OM = "https://www.ocean-monkeys.com";

const FLIGHT: Line = { he: "טיסה", en: "Flight" };
const INSURANCE: Line = { he: "ביטוח נסיעות", en: "Travel insurance" };
const BOARDS: Line = { he: "גלשנים וציוד", en: "Boards and gear" };
const DRINKS: Line = { he: "אלכוהול ושתייה קלה", en: "Alcohol and soft drinks" };
const TIP: Line = { he: "תשר לצוות המקומי ($100)", en: "Tip for the local team ($100)" };
const TIP_OPEN: Line = { he: "תשר לצוות המקומי", en: "Tip for the local team" };

const COACHING: Line = { he: "ליווי שלי, במים ומחוץ למים", en: "My coaching, in and out of the water" };
const VIDEO: Line = { he: "צילום מקצועי וניתוחי וידאו אישיים", en: "Pro filming and personal video analysis" };

const SRI_LANKA = {
  usd: 3100,
  included: [
    COACHING, VIDEO,
    { he: "2 סשנים מודרכים ביום", en: "2 guided sessions a day" },
    { he: "9 לילות בחדר זוגי, ארוחות בוקר וערב", en: "9 nights in a double room, breakfast and dinner" },
    { he: "כל ההסעות, ומדריכים מקומיים", en: "All transfers, and local guides" },
    { he: "טיול יום להרי אלה", en: "A day trip to the Ella highlands" },
  ],
  notIncluded: [
    FLIGHT, { he: "ארוחות צהריים", en: "Lunches" }, { he: "ויזה דיגיטלית לסרי לנקה", en: "Sri Lanka digital visa" },
    INSURANCE, BOARDS, DRINKS, TIP,
  ],
};

/**
 * Keyed by clinic id. Checked by hand on 2026-12-25 against each trip's page
 * and sign-up form. The price and the places left are read again every day
 * (lib/partner.ts), so what is written here is only the fallback.
 */
export const TRIP_FACTS: Record<string, TripFacts> = {
  // A full group of six in shared rooms. The page has every price.
  mexico2027: {
    usd: 4150,
    own: true,
    page: "/saladita",
    book: "/saladita",
    included: [
      { he: "ליווי שלי, וניתוח וידאו אישי כל יום", en: "My coaching, and personal video analysis every day" },
      { he: "10 סשני בוקר ו־5 סשני ערב, עם צילום", en: "10 morning and 5 evening sessions, filmed" },
      { he: "10 לילות בווילה, ארוחות בוקר וערב", en: "10 nights in a villa, breakfast and dinner" },
      { he: "גלשן, הסעות משדה התעופה ו־2 יציאות בסירה", en: "Board, airport transfers and 2 boat trips" },
    ],
    notIncluded: [FLIGHT, INSURANCE, { he: "ארוחות צהריים", en: "Lunches" }],
  },
  srilanka1: { ...SRI_LANKA, page: `${OM}/sri-lanka-jan-14-2027`, book: `${OM}/sign-up/14.01.2027` },
  srilanka2: { ...SRI_LANKA, page: `${OM}/sri-lanka-jan-30-2027`, book: `${OM}/sign-up/29.1.2027` },
  nicaragua: {
    usd: 3450,
    page: `${OM}/nicaragua-may-21-2027`,
    book: `${OM}/sign-up/21.05.2027`,
    included: [
      COACHING, VIDEO,
      { he: "10 לילות בשני ריזורטים, חדר זוגי או שלישייה", en: "10 nights in two resorts, double or triple room" },
      { he: "3 ארוחות ביום", en: "3 meals a day" },
      { he: "כל ההסעות והסירות, ומדריך מקומי", en: "All transfers and boats, and a local guide" },
      { he: "יום בקטמרן", en: "A day on a catamaran" },
    ],
    notIncluded: [FLIGHT, INSURANCE, BOARDS, DRINKS, { he: "עיסויים", en: "Massages" }, TIP],
  },
  angola: {
    // Their page says 3,200 and their form 3,350: the higher one until they agree.
    usd: 3350,
    page: `${OM}/angola-jun-17-2027`,
    book: `${OM}/sign-up/16.06.2027`,
    included: [
      COACHING, VIDEO,
      { he: "9 לילות בחדר זוגי בקאבו לדו", en: "9 nights in a double room in Cabo Ledo" },
      { he: "9 ארוחות בוקר ו־8 ארוחות צהריים", en: "9 breakfasts and 8 lunches" },
      { he: "הסעות משדה התעופה ובחזרה, ומדריך מקומי", en: "Airport transfers both ways, and a local guide" },
      { he: "ביקור במערות קאבו לדו", en: "A visit to the Cabo Ledo caves" },
    ],
    notIncluded: [FLIGHT, { he: "ארוחות ערב", en: "Dinners" }, INSURANCE, BOARDS, DRINKS, TIP_OPEN],
  },
  mentawai: {
    usd: 4600,
    page: `${OM}/mentawai-september-2027`,
    book: `${OM}/sign-up/3.3.2027`,
    included: [
      COACHING, VIDEO,
      { he: "10 לילות, 3 ארוחות ביום", en: "10 nights, 3 meals a day" },
      { he: "סירות לגלים וכל ההסעות", en: "Boats to the waves and all transfers" },
      { he: "מדריכים מקומיים", en: "Local guides" },
    ],
    notIncluded: [FLIGHT, { he: "ויזה לדרכון ישראלי ($770)", en: "Visa for an Israeli passport ($770)" }, INSURANCE, BOARDS, DRINKS, TIP_OPEN],
  },
};

export const factsOf = (c: Clinic | undefined): TripFacts | undefined => (c ? TRIP_FACTS[c.id] : undefined);

/** The lowest price among a destination's trips. */
export const fromUsdOf = (d: Destination): number | undefined => {
  const prices = d.clinicIds.map((id) => TRIP_FACTS[id]?.usd).filter((n): n is number => !!n);
  return prices.length ? Math.min(...prices) : d.fromUsd;
};

export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

/* ── The daily check ── */

/** What the partner's site says about one trip today. */
export interface LiveTrip {
  id: string;
  full?: boolean;
  /** Seats left, only when the partner says a number. */
  spotsLeft?: number;
  usd?: number;
}

/**
 * Lay today's answers over the stored ones. Same answers in, same trips out,
 * so the server and the browser can both do it before they draw.
 */
export function applyLive(live: LiveTrip[]) {
  for (const t of live) {
    const clinic = CLINICS.find((c) => c.id === t.id);
    const facts = TRIP_FACTS[t.id];
    if (!clinic || !facts) continue;
    if (t.full !== undefined) {
      clinic.status = t.full ? "full" : "open";
      clinic.spotsLeft = t.full ? undefined : t.spotsLeft;
    }
    if (t.usd) facts.usd = t.usd;
  }
}
