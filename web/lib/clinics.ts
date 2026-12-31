const WA = "972542491388";
export const wa = (msg: string) =>
  `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;

export type ClinicStatus = "open" | "full" | "soon";
export type Level = "beginner" | "intermediate" | "advanced";
export type WaveType = "mellow" | "point" | "reef";
export type BoardType = "longboard" | "shortboard" | "any";
export type Season = "sep" | "oct" | "nov" | "dec" | "jan" | "feb";

export interface Clinic {
  id: string;
  name: string;
  nameHe: string;
  loc: string;
  locHe: string;
  flag: string;
  dates: string;
  datesHe: string;
  /** ISO "YYYY-MM-DD", inclusive */
  start: string;
  end: string;
  /** Dates not final yet: start/end only frame the season, and the UI says so. */
  tba?: boolean;
  /** Seats still free, when the number is worth saying out loud. */
  spotsLeft?: number;
  season: Season[];
  levels: Level[];
  waves: WaveType[];
  boards: BoardType[];
  desc: string;
  descHe: string;
  tags: string[];
  tagsHe: string[];
  status: ClinicStatus;
  gradient: string;
  accentColor: string;
  waMsg: string;
  /** Placeholder image (unsplash) — swap with real photos */
  image: string;
}

export const CLINICS: Clinic[] = [
  {
    id: "mentawai",
    name: "Mentawai Islands",
    nameHe: "איי מנטאוואי",
    loc: "Mentawai Islands, Indonesia",
    locHe: "איי מנטאוואי, אינדונזיה",
    flag: "🇮🇩",
    dates: "Aug 31 – Sep 11, 2027",
    datesHe: "31 באוגוסט – 11 בספטמבר 2027",
    start: "2027-08-31",
    end: "2027-09-11",
    season: ["sep"],
    levels: ["intermediate", "advanced"],
    waves: ["reef"],
    boards: ["shortboard", "any"],
    desc: "Some of the best reef waves in the world, reached by boat every day from the resort.",
    descHe: "גלי ריף מהטובים בעולם, יוצאים אליהם כל יום בסירה מהריזורט.",
    tags: ["Boats to the waves", "Reef passes", "No wetsuit"],
    tagsHe: ["סירות לגלים", "ריפים", "ללא חליפה"],
    status: "open",
    gradient: "linear-gradient(145deg, #071a2e 0%, #0a4a6e 60%, #0e7fa8 100%)",
    accentColor: "#0e7fa8",
    waMsg: "שלום עומר, אני מעוניין/ת לשמוע עוד על הסדנה במנטאוואי (31 באוגוסט – 11 בספטמבר 2027) 🌊",
    image: "/images/mentawai.jpg",
  },
  {
    id: "phil1",
    name: "Siargao — Cloud 9 (Window 1)",
    nameHe: "סיארגאו — Cloud 9 (חלון ראשון)",
    loc: "Siargao, Philippines",
    locHe: "סיארגאו, פיליפינים",
    flag: "🇵🇭",
    dates: "Oct 3–13, 2026",
    datesHe: "3–13 אוקטובר 2026",
    start: "2026-10-03",
    end: "2026-10-13",
    season: ["oct"],
    levels: ["beginner", "intermediate", "advanced"],
    waves: ["reef", "mellow"],
    boards: ["shortboard", "longboard", "any"],
    desc: "Peak Siargao season. Cloud 9's famous right for the chargers, mellow Jacking Horse for those progressing.",
    descHe: "שיא העונה בסיארגאו. Cloud 9 הימינית הנודעת לסחופים, Jacking Horse המתון לאלה שמתקדמים.",
    tags: ["All levels", "Peak season", "Reef + beach"],
    tagsHe: ["כל הרמות", "שיא העונה", "ריף + חוף"],
    status: "open",
    gradient: "linear-gradient(145deg, #0a2e1a 0%, #0a6e3a 60%, #10b870 100%)",
    accentColor: "#10b870",
    waMsg: "שלום עומר, אני מעוניין/ת לשמוע עוד על סדנת הגלישה בפיליפינים – חלון ראשון (3–13 אוקטובר 2026) 🏄",
    image: "/images/philippines.jpg",
  },
  {
    id: "phil2",
    name: "Siargao — Festival Window (Window 2)",
    nameHe: "סיארגאו — פסטיבל (חלון שני)",
    loc: "Siargao, Philippines",
    locHe: "סיארגאו, פיליפינים",
    flag: "🇵🇭",
    dates: "Oct 17–27, 2026",
    datesHe: "17–27 אוקטובר 2026",
    start: "2026-10-17",
    end: "2026-10-27",
    season: ["oct"],
    levels: ["intermediate", "advanced"],
    waves: ["reef"],
    boards: ["shortboard", "any"],
    desc: "Ride during the Siargao International Surfing Cup energy. Electric atmosphere, alternate breaks away from contest crowds.",
    descHe: "גלישה בזמן האנרגיה של גביע הגלישה הבינלאומי. אווירה חשמלית, גלים אלטרנטיביים מחוץ לעומס.",
    tags: ["Contest energy", "Intermediate+", "High season"],
    tagsHe: ["אנרגיית תחרות", "בינוני+", "עונת שיא"],
    status: "open",
    gradient: "linear-gradient(145deg, #0a1e2e 0%, #0a3a6e 60%, #2060c8 100%)",
    accentColor: "#2060c8",
    waMsg: "שלום עומר, אני מעוניין/ת לשמוע עוד על סדנת הגלישה בפיליפינים – חלון שני (17–27 אוקטובר 2026) 🏄",
    image: "/images/philippines.jpg",
  },
  {
    id: "elsalvador",
    name: "El Salvador Pointbreak Camp",
    nameHe: "אל סלבדור — מחנה פוינטברייק",
    loc: "La Libertad coast, El Salvador",
    locHe: "חוף לה ליברטד, אל סלבדור",
    flag: "🇸🇻",
    dates: "Nov 13–23, 2026",
    datesHe: "13–23 נובמבר 2026",
    start: "2026-11-13",
    end: "2026-11-23",
    season: ["nov"],
    levels: ["beginner", "intermediate", "advanced"],
    waves: ["point", "mellow"],
    boards: ["longboard", "shortboard", "any"],
    desc: "Endless peeling rights on the longest waves in Central America. Offshore mornings, 26–28°C water, longboard heaven.",
    descHe: "ימניות אינסופיות על הגלים הארוכים ביותר במרכז אמריקה. בוקר אופשור, מים של 26–28°C, גן עדן ללונגבורד.",
    tags: ["All levels", "Point breaks", "Longboard-friendly"],
    tagsHe: ["כל הרמות", "פוינטברייקס", "ידידותי ללונגבורד"],
    status: "open",
    gradient: "linear-gradient(145deg, #2a1200 0%, #8a3a00 60%, #e06010 100%)",
    accentColor: "#e06010",
    waMsg: "שלום עומר, אני מעוניין/ת לשמוע עוד על סדנת הגלישה באל סלבדור (13–23 נובמבר 2026) 🌊",
    image: "/images/el-salvador.jpg",
  },
  {
    id: "mexico",
    name: "Saladita Longboard Retreat (Window 1)",
    nameHe: "סאלאדיטה — סדנת לונגבורד (חלון ראשון)",
    loc: "Saladita, Guerrero, Mexico",
    locHe: "סאלאדיטה, גררו, מקסיקו",
    flag: "🇲🇽",
    dates: "Nov 28 – Dec 15, 2026",
    datesHe: "28 בנובמבר – 15 בדצמבר 2026",
    start: "2026-11-28",
    end: "2026-12-15",
    season: ["nov", "dec"],
    levels: ["beginner", "intermediate"],
    waves: ["mellow", "point"],
    boards: ["longboard", "any"],
    desc: "One of Mexico's premier point breaks — built for longboarding. Nights in a modern beachfront villa with chef meals and a lap pool.",
    descHe: "אחת מהפוינטברייקים הטובים במקסיקו — נבנה ללונגבורד. לינה בווילה מודרנית על חוף הים עם שף ובריכה.",
    tags: ["Longboard paradise", "Villa stay", "Chef meals"],
    tagsHe: ["גן עדן ללונגבורד", "ווילה על הים", "שף"],
    status: "full",
    gradient: "linear-gradient(145deg, #1e0a30 0%, #6a1a80 60%, #c030c0 100%)",
    accentColor: "#c030c0",
    waMsg: "שלום עומר, אני מעוניין/ת להצטרף לרשימת ההמתנה של סדנת הגלישה במקסיקו – סאלאדיטה, חלון ראשון (28/11–15/12/2026) 🏄",
    image: "/images/mexico.jpg",
  },
  {
    id: "mexico2",
    name: "Saladita Longboard Retreat (Window 2)",
    nameHe: "סאלאדיטה — סדנת לונגבורד (חלון שני)",
    loc: "Saladita, Guerrero, Mexico",
    locHe: "סאלאדיטה, גררו, מקסיקו",
    flag: "🇲🇽",
    dates: "Dec 15–26, 2026",
    datesHe: "15–26 בדצמבר 2026",
    start: "2026-12-15",
    end: "2026-12-26",
    season: ["dec"],
    levels: ["beginner", "intermediate"],
    waves: ["mellow", "point"],
    boards: ["longboard", "any"],
    desc: "One of Mexico's premier point breaks — built for longboarding. Nights in a modern beachfront villa with chef meals and a lap pool.",
    descHe: "אחת מהפוינטברייקים הטובים במקסיקו — נבנה ללונגבורד. לינה בווילה מודרנית על חוף הים עם שף ובריכה.",
    tags: ["Longboard paradise", "Villa stay", "Chef meals"],
    tagsHe: ["גן עדן ללונגבורד", "ווילה על הים", "שף"],
    status: "full",
    gradient: "linear-gradient(145deg, #2e0a1c 0%, #8a1a50 60%, #e0407a 100%)",
    accentColor: "#e0407a",
    waMsg: "שלום עומר, אני מעוניין/ת להצטרף לרשימת ההמתנה של סדנת הגלישה במקסיקו – סאלאדיטה, חלון שני (15/12–26/12/2026) 🏄",
    image: "/images/mexico.jpg",
  },
  {
    id: "mexico2027",
    name: "Saladita Longboard Clinic",
    nameHe: "סאלאדיטה, סדנת לונגבורד",
    loc: "Saladita, Guerrero, Mexico",
    locHe: "סאלאדיטה, גררו, מקסיקו",
    flag: "🇲🇽",
    dates: "Dec 5–15, 2027",
    datesHe: "5–15 בדצמבר 2027",
    start: "2027-12-05",
    end: "2027-12-15",
    season: ["dec"],
    levels: ["beginner", "intermediate"],
    waves: ["mellow", "point"],
    boards: ["longboard", "any"],
    desc: "My own small longboard clinic on one of Mexico's longest waves. Ten days of surfing, personal video analysis every day, and a villa five minutes' walk from the wave.",
    descHe: "סדנת לונגבורד קטנה שלי, על אחד הגלים הארוכים במקסיקו. 10 ימי גלישה, ניתוח וידאו אישי כל יום, ווילה חמש דקות הליכה מהגל.",
    tags: ["Longboard paradise", "Villa stay", "Chef meals"],
    tagsHe: ["גן עדן ללונגבורד", "וילה עם בריכה", "מבשלת מקומית"],
    status: "open",
    gradient: "linear-gradient(145deg, #2e0a1c 0%, #8a1a50 60%, #e0407a 100%)",
    accentColor: "#e0407a",
    waMsg: "היי עומר, יש לי שאלה על הסדנה בסאלאדיטה, 5 עד 15 בדצמבר 2027 🌊",
    image: "/images/mexico.jpg",
  },
  {
    id: "srilanka1",
    name: "Sri Lanka South Coast (Window 1)",
    nameHe: "סרי לנקה — חוף דרום (חלון ראשון)",
    loc: "Ahangama / Mirissa, Sri Lanka",
    locHe: "אהנגמה / מיריסה, סרי לנקה",
    flag: "🇱🇰",
    dates: "Jan 14–23, 2027",
    datesHe: "14–23 ינואר 2027",
    start: "2027-01-14",
    end: "2027-01-23",
    season: ["jan"],
    levels: ["beginner", "intermediate"],
    waves: ["mellow", "point"],
    boards: ["longboard", "shortboard", "any"],
    desc: "The friendliest waves we run. Soft beach breaks for first turns, playful points for longboarding, plus an overnight in the Ella highlands.",
    descHe: "הגלים הידידותיים ביותר שלנו. בריכות חול לתורות ראשונות, פוינטים ללונגבורד, ולינה בהרי אלה.",
    tags: ["Beginner-friendly", "Ella overnight", "Nature & culture"],
    tagsHe: ["ידידותי למתחילים", "לינה באלה", "טבע ותרבות"],
    status: "open",
    spotsLeft: 1,
    gradient: "linear-gradient(145deg, #1e1000 0%, #7a3800 60%, #e07820 100%)",
    accentColor: "#e07820",
    waMsg: "שלום עומר, אני מעוניין/ת לשמוע עוד על סדנת הגלישה בסרי לנקה – חלון ראשון (14–23 ינואר 2027) 🌊",
    image: "/images/sri-lanka.jpg",
  },
  {
    id: "srilanka2",
    name: "Sri Lanka South Coast (Window 2)",
    nameHe: "סרי לנקה — חוף דרום (חלון שני)",
    loc: "Ahangama / Mirissa, Sri Lanka",
    locHe: "אהנגמה / מיריסה, סרי לנקה",
    flag: "🇱🇰",
    dates: "Jan 30 – Feb 8, 2027",
    datesHe: "30 בינואר – 8 בפברואר 2027",
    start: "2027-01-30",
    end: "2027-02-08",
    season: ["jan", "feb"],
    levels: ["beginner", "intermediate"],
    waves: ["mellow", "point"],
    boards: ["longboard", "shortboard", "any"],
    desc: "The friendliest waves we run. Soft beach breaks for first turns, playful points for longboarding, plus an overnight in the Ella highlands.",
    descHe: "הגלים הידידותיים ביותר שלנו. בריכות חול לתורות ראשונות, פוינטים ללונגבורד, ולינה בהרי אלה.",
    tags: ["Beginner-friendly", "Ella overnight", "Nature & culture"],
    tagsHe: ["ידידותי למתחילים", "לינה באלה", "טבע ותרבות"],
    status: "open",
    spotsLeft: 1,
    gradient: "linear-gradient(145deg, #0a1030 0%, #1a2c80 60%, #4060d8 100%)",
    accentColor: "#4060d8",
    waMsg: "שלום עומר, אני מעוניין/ת לשמוע עוד על סדנת הגלישה בסרי לנקה – חלון שני (30 בינואר – 8 בפברואר 2027) 🌊",
    image: "/images/sri-lanka.jpg",
  },
  {
    id: "nicaragua",
    name: "Nicaragua — Maderas & Popoyo",
    nameHe: "ניקרגואה — מדרס ופופויו",
    loc: "Maderas & Popoyo, Nicaragua",
    locHe: "מדרס ופופויו, ניקרגואה",
    flag: "🇳🇮",
    dates: "May 21–31, 2027",
    datesHe: "21–31 במאי 2027",
    start: "2027-05-21",
    end: "2027-05-31",
    season: [],
    levels: ["intermediate", "advanced"],
    waves: ["reef"],
    boards: ["shortboard", "any"],
    desc: "Maderas, then Popoyo. Reef breaks, long lefts, and a day on a catamaran.",
    descHe: "מדרס ואז פופויו. ריפים, לפטים ארוכים, ויום בקטמרן.",
    tags: ["Reef breaks", "Long lefts", "Catamaran day"],
    tagsHe: ["ריפים", "לפטים ארוכים", "יום קטמרן"],
    status: "open",
    gradient: "linear-gradient(145deg, #06222a 0%, #0a5a66 60%, #14a5a0 100%)",
    accentColor: "#14a5a0",
    waMsg: "שלום עומר, אני מעוניין/ת לשמוע עוד על סדנת הגלישה בניקרגואה (21–31 במאי 2027) 🌊",
    image: "/images/nicaragua.svg",
  },
  {
    id: "angola",
    name: "Angola — Cabo Ledo",
    nameHe: "אנגולה — קאבו לדו",
    loc: "Cabo Ledo, Angola",
    locHe: "קאבו לדו, אנגולה",
    flag: "🇦🇴",
    dates: "Jun 17–26, 2027",
    datesHe: "17–26 ביוני 2027",
    start: "2027-06-17",
    end: "2027-06-26",
    season: [],
    levels: ["beginner", "intermediate", "advanced"],
    waves: ["point", "mellow"],
    boards: ["longboard", "shortboard", "any"],
    desc: "Cabo Ledo: a long, soft left point where you repeat the same move again and again.",
    descHe: "קאבו לדו: פוינט שמאלי ארוך ורך, שחוזרים בו על אותה תנועה שוב ושוב.",
    tags: ["9 nights", "Point break", "Wetsuit"],
    tagsHe: ["9 לילות", "פוינטברייק", "חליפה"],
    status: "open",
    gradient: "linear-gradient(145deg, #1c120c 0%, #5a3a22 60%, #b9783c 100%)",
    accentColor: "#b9783c",
    waMsg: "היי עומר, אני רוצה לשמוע על סדנת אנגולה (17–26 ביוני 2027) 🇦🇴",
    image: "/images/angola.jpg",
  },
];

export const SEASON_LABEL: Record<Season, string> = {
  sep: "ספטמבר 2026",
  oct: "אוקטובר 2026",
  nov: "נובמבר 2026",
  dec: "דצמבר 2026",
  jan: "ינואר 2027",
  feb: "פברואר 2027",
};

/** One place on the globe. Several trips can share a destination. */
export interface Destination {
  id: string;
  country: string;
  countryHe: string;
  flag: string;
  location: [number, number];
  clinicIds: string[];
  /**
   * Price per surfer in US dollars, flight not included, for a destination whose
   * next trip has no facts of its own yet (lib/trips.ts holds the others).
   */
  fromUsd?: number;
  /** Several prices by group size: say "from". */
  fromPrice?: boolean;
  /** Who it suits, in a few words. */
  fit?: { he: string; en: string };
}

export const DESTINATIONS: Destination[] = [
  { id: "indonesia",   country: "Indonesia",   countryHe: "אינדונזיה",  flag: "🇮🇩", location: [-1.50,   99.80], clinicIds: ["mentawai"], fit: { he: "בינוניים ומתקדמים, גלי ריף", en: "Intermediate and advanced, reef waves" } },
  { id: "philippines", country: "Philippines", countryHe: "פיליפינים",  flag: "🇵🇭", location: [ 9.85,  126.05], clinicIds: ["phil1", "phil2"] },
  { id: "srilanka",    country: "Sri Lanka",   countryHe: "סרי לנקה",   flag: "🇱🇰", location: [ 5.97,   80.36], clinicIds: ["srilanka1", "srilanka2"], fit: { he: "גולשים עצמאיים, כל הרמות", en: "Independent surfers, all levels" } },
  { id: "elsalvador",  country: "El Salvador", countryHe: "אל סלבדור",  flag: "🇸🇻", location: [13.70,  -89.20], clinicIds: ["elsalvador"] },
  { id: "mexico",      country: "Mexico",      countryHe: "מקסיקו",     flag: "🇲🇽", location: [17.70, -101.50], clinicIds: ["mexico", "mexico2", "mexico2027"], fromPrice: true, fit: { he: "סאלאדיטה, לונגבורד, קבוצה קטנה", en: "Saladita, longboard, small group" } },
  { id: "nicaragua",   country: "Nicaragua",   countryHe: "ניקרגואה",   flag: "🇳🇮", location: [11.45,  -86.06], clinicIds: ["nicaragua"], fit: { he: "גולשים עצמאיים, כל הרמות", en: "Independent surfers, all levels" } },
  { id: "angola",      country: "Angola",      countryHe: "אנגולה",     flag: "🇦🇴", location: [-9.68,   13.18], clinicIds: ["angola"], fit: { he: "גולשים עצמאיים, גל ארוך ורך", en: "Independent surfers, a long soft wave" } },
];

export const destinationOf = (clinicId: string) =>
  DESTINATIONS.find((d) => d.clinicIds.includes(clinicId));

export const clinicsOf = (d: Destination) =>
  d.clinicIds.map((id) => CLINICS.find((c) => c.id === id)!).filter(Boolean);

/* ── Time-aware helpers ── */

const MONTHS_HE = ["ינואר","פברואר","מרץ","אפריל","מאי","יוני","יולי","אוגוסט","ספטמבר","אוקטובר","נובמבר","דצמבר"];
const MONTHS_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const MONTHS_EN_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

/** `today` is "YYYY-MM-DD"; an empty string means "not known yet" (server render). */
export const isPast = (c: Clinic, today: string) => !!today && !c.tba && c.end < today;

/** Under way right now. */
export const isRunning = (c: Clinic, today: string) => !!today && !c.tba && c.start <= today && today <= c.end;

/** A dated trip you can still sign up for: not started, not full. */
export const isJoinable = (c: Clinic, today: string) => !c.tba && c.status !== "full" && c.start > today;

/**
 * When a trip can next be joined: its own start if there is still room, or the
 * same dates a year on once it is full, running or finished.
 */
export const nextRunStart = (c: Clinic, today: string): string =>
  c.tba || isJoinable(c, today) ? c.start : `${Number(c.start.slice(0, 4)) + 1}${c.start.slice(4)}`;

const nextRunOf = (d: Destination, today: string) =>
  clinicsOf(d).map((c) => nextRunStart(c, today)).sort()[0] ?? "9999";

/**
 * Destinations in the order you could go: the closest date with room first,
 * then round the year (as of late 2026: Sri Lanka, Nicaragua, Angola,
 * Indonesia, Philippines, El Salvador, Mexico).
 */
export const closestFirst = (today: string) => (a: Destination, b: Destination) =>
  nextRunOf(a, today).localeCompare(nextRunOf(b, today));

/** Trips for the destinations list: the ones with room first, then by date. */
export const byUpcoming = (today: string) => (a: Clinic, b: Clinic) => {
  const ja = isJoinable(a, today), jb = isJoinable(b, today);
  if (ja !== jb) return ja ? -1 : 1;
  // A full trip that is still ahead keeps its own date; a finished one sorts by its next run.
  const key = (c: Clinic) => (isPast(c, today) || isRunning(c, today) ? nextRunStart(c, today) : c.start);
  return key(a).localeCompare(key(b));
};

/**
 * The next trip a destination runs, if one is on the books: the first that
 * has not started yet and still has room, or failing that the nearest one.
 */
export const nextClinicOf = (d: Destination, today: string): Clinic | undefined => {
  const live = clinicsOf(d).filter((c) => !isPast(c, today)).sort((a, b) => a.start.localeCompare(b.start));
  const ahead = live.filter((c) => c.start > today);
  // A date with room beats a full one that comes sooner.
  return ahead.find((c) => c.status !== "full") ?? ahead[0] ?? live[0];
};

const STATUS_LABEL: Record<"he" | "en", Record<ClinicStatus, string>> = {
  he: { open: "מקומות פנויים", full: "מלא · רשימת המתנה", soon: "בקרוב" },
  en: { open: "Spots open", full: "Full · Waitlist", soon: "Coming soon" },
};

/* ── Pre-booking ──
 * A trip that has already run, is under way, or has no dates yet is never
 * taken down: it takes pre-bookings for its next run, in one of two group sizes. */

export type GroupKind = "vip" | "regular";
export const GROUPS: { id: GroupKind; he: string; en: string; sizeHe: string; sizeEn: string }[] = [
  { id: "vip",     he: "קבוצת VIP",   en: "VIP group",     sizeHe: "4–6 משתתפים",   sizeEn: "4–6 people" },
  { id: "regular", he: "קבוצה רגילה", en: "Regular group", sizeHe: "10–12 משתתפים", sizeEn: "10–12 people" },
];

export const isPrebook = (c: Clinic, today: string) => isPast(c, today) || isRunning(c, today) || !!c.tba;

/** The middle day of a trip: the month most of it falls in. */
const midpoint = (c: Clinic) => new Date((Date.parse(c.start) + Date.parse(c.end)) / 2);

/** The year a pre-booking is for: the year after the trip, or the trip's own when it has no dates yet. */
export const prebookYear = (c: Clinic) => (c.tba ? Number(c.start.slice(0, 4)) : midpoint(c).getUTCFullYear() + 1);

/**
 * When the next run is expected: the same month a year on, e.g. "November
 * 2027". Deliberately a month and not a date, since the dates are not set.
 */
export const prebookSeason = (c: Clinic, lang: "he" | "en") => {
  if (c.tba) return (lang === "he" ? c.datesHe : c.dates).split(" · ")[0];
  return `${(lang === "he" ? MONTHS_HE : MONTHS_EN)[midpoint(c).getUTCMonth()]} ${prebookYear(c)}`;
};

/**
 * The short date a destination wears on the home screen: the day its next
 * trip with room starts, or the month of its next run.
 */
export function closestDate(d: Destination, today: string, lang: "he" | "en"): string {
  const trips = clinicsOf(d).slice().sort((a, b) => nextRunStart(a, today).localeCompare(nextRunStart(b, today)));
  const c = trips[0];
  if (!c) return "";
  if (!isJoinable(c, today)) return prebookSeason(c, lang);
  const [y, m, day] = c.start.split("-").map(Number);
  return lang === "he" ? `${day} ב${MONTHS_HE[m - 1]} ${y}` : `${MONTHS_EN_SHORT[m - 1]} ${day}, ${y}`;
}

/** The line a trip's status chip shows right now. */
export function statusText(c: Clinic, today: string, lang: "he" | "en"): string {
  const he = lang === "he";
  if (isPast(c, today)) return he ? "כבר היה" : "Already happened";
  if (isRunning(c, today)) return he ? "קורה עכשיו" : "Happening now";
  if (c.tba) return he ? "הרשמה מוקדמת פתוחה" : "Pre-booking open";
  if (c.status === "open" && c.spotsLeft != null) {
    if (c.spotsLeft === 1) return he ? "נשאר מקום אחד" : "1 spot left";
    return he ? `נשארו ${c.spotsLeft} מקומות` : `${c.spotsLeft} spots left`;
  }
  return STATUS_LABEL[lang][c.status];
}

/** Chip colour on a dark surface: quiet once a trip is over, warm when seats are few. */
export function statusColor(c: Clinic, today: string): string {
  if (isPast(c, today)) return "#bbbbbb";
  if (isRunning(c, today)) return "#3ddc84";
  if (c.tba) return "#8B6FF0";
  if (c.status === "full") return "#ff6b5b";
  if (c.status === "soon") return "#bbbbbb";
  return c.spotsLeft != null && c.spotsLeft <= 3 ? "#F0A830" : "#3ddc84";
}
