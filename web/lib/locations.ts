import { DESTINATIONS, type Destination, type Level } from "@/lib/clinics";

/**
 * What each place is like to surf, as Omer teaches it.
 *
 * Sources: his own rules (Saladita is longboard only; Sri Lanka and Angola take
 * longboards, mid-lengths and shortboards; shortboarding Angola takes a very
 * versatile surfer), plus his clinic logs and debriefs in the Obsidian brain
 * (wave direction, character, and his difficulty ladder:
 * Israel → Sri Lanka / Angola → Philippines → El Salvador → Nicaragua, Mentawai).
 *
 * The recommender (lib/recommend.ts) and the destination sheet both read this.
 */

export type Board = "longboard" | "midlength" | "shortboard";
export type Direction = "right" | "left";
export type Tx = { he: string; en: string };

export interface LocationProfile {
  destId: string;
  /** Boards that belong on this wave. */
  boards: Board[];
  /** A board that only works here from this level up. */
  boardMinLevel?: Partial<Record<Board, Level>>;
  /** Shown when a board comes with a condition. */
  boardNote?: Tx;
  /** Which way the waves we surf there break. Both listed = a real mix. */
  directions: Direction[];
  /** One line on the wave itself. */
  wave: Tx;
  /** Who the place is for. */
  bestFor: Tx;
  /** Levels that can join. */
  levels: Level[];
  /** Levels the place is ideal for. */
  sweet: Level[];
  /** How Omer ranks it for a mid-length rider (higher = better first pick). */
  midlengthRank?: number;
}

export const PROFILES: LocationProfile[] = [
  {
    destId: "mexico",
    boards: ["longboard"],
    boardNote: { he: "לונגבורד בלבד.", en: "Longboards only." },
    directions: ["left"],
    wave: {
      he: "פוינט שמאלי ארוך ועדין. גל של לונגבורד, עם זמן ללכת על הגלשן.",
      en: "A long, gentle left point. A longboard wave, with time to walk the board.",
    },
    bestFor: {
      he: "למי שרוצה לונגבורד נקי: הליכה, קצב וסטייל.",
      en: "For pure longboarding: walking, trim and style.",
    },
    levels: ["beginner", "intermediate", "advanced"],
    sweet: ["beginner", "intermediate"],
  },
  {
    destId: "srilanka",
    boards: ["longboard", "midlength", "shortboard"],
    directions: ["right", "left"],
    wave: {
      he: "המדרגה הראשונה אחרי ישראל: גלים ידידותיים לכל סוגי הגלשנים.",
      en: "The first step up from Israel: friendly waves for every kind of board.",
    },
    bestFor: {
      he: "לטיול גלישה ראשון בחו״ל, ולמי שבונה בסיס.",
      en: "For a first surf trip abroad, and for building your base.",
    },
    levels: ["beginner", "intermediate"],
    sweet: ["beginner", "intermediate"],
    midlengthRank: 2,
  },
  {
    destId: "angola",
    boards: ["longboard", "midlength", "shortboard"],
    boardMinLevel: { shortboard: "advanced" },
    boardNote: {
      he: "לונגבורד ומיד-לנגת׳ מרגישים כאן בבית. שורטבורד רק לגולשים מנוסים ורב-גוניים מאוד, כי הגל רך.",
      en: "Longboards and mid-lengths are at home here. Shortboards only for very experienced, versatile surfers: the wave is soft.",
    },
    directions: ["left"],
    wave: {
      he: "פוינט שמאלי ארוך ורך. גל שחוזרים בו על אותה תנועה שוב ושוב.",
      en: "A long, soft left point. A wave for repeating the same move again and again.",
    },
    bestFor: {
      he: "למי שרוצה גל רגוע ונעים, והרבה חזרות.",
      en: "For a calm, fun wave and lots of repetition.",
    },
    levels: ["beginner", "intermediate", "advanced"],
    sweet: ["beginner", "intermediate"],
    midlengthRank: 1,
  },
  {
    destId: "philippines",
    boards: ["longboard", "midlength", "shortboard"],
    directions: ["right", "left"],
    wave: {
      he: "ריפים שמגיעים אליהם בסירה, ימינה ושמאלה. יש ספוטים נוחים ויש מהירים וצינוריים.",
      en: "Reef breaks reached by boat, rights and lefts. Some spots are forgiving, some fast and hollow.",
    },
    bestFor: {
      he: "מדרגה אחת מעל: הצעד החכם אחרי סרי לנקה או אנגולה. הקבוצה מתחלקת לפי רמה.",
      en: "One level up: the smart step after Sri Lanka or Angola. The group splits by level.",
    },
    levels: ["beginner", "intermediate", "advanced"],
    sweet: ["intermediate"],
    midlengthRank: 3,
  },
  {
    destId: "elsalvador",
    boards: ["longboard", "midlength", "shortboard"],
    directions: ["right"],
    wave: {
      he: "פוינטים ימניים ארוכים עם עוצמה. כל גל פשוט ארוך.",
      en: "Long right points with power. Every wave is simply long.",
    },
    bestFor: {
      he: "למי שרוצה ימניים ארוכים ועוצמה. שלוש מדרגות מעל ישראל.",
      en: "For long rights with power. Three levels up from Israel.",
    },
    levels: ["intermediate", "advanced"],
    sweet: ["advanced"],
    midlengthRank: 4,
  },
  {
    destId: "nicaragua",
    boards: ["midlength", "shortboard"],
    directions: ["left"],
    wave: {
      he: "ריפים עם עוצמה ולפטים ארוכים.",
      en: "Reef breaks with power, and long lefts.",
    },
    bestFor: {
      he: "למי שמחפש עוצמה. מדרגה מעל אל סלבדור.",
      en: "For surfers after power. A step above El Salvador.",
    },
    levels: ["intermediate", "advanced"],
    sweet: ["advanced"],
  },
  {
    destId: "indonesia",
    boards: ["shortboard"],
    boardNote: {
      he: "בעיקר שורטבורד: הריף רדוד והירידות תלולות.",
      en: "Mostly shortboards: the reef is shallow and the drops are steep.",
    },
    directions: ["right", "left"],
    wave: {
      he: "ריפים מסירה: גלים ארוכים ואיכותיים, חלקם צינוריים ורדודים.",
      en: "Reef passes from a boat: long, quality waves, some hollow and shallow.",
    },
    bestFor: {
      he: "לגולשים מנוסים שרוצים את הגלים הכי טובים, ומוכנים לריף.",
      en: "For experienced surfers who want the best waves and are ready for reef.",
    },
    levels: ["intermediate", "advanced"],
    sweet: ["advanced"],
  },
];

export const profileOf = (destId: string) => PROFILES.find((p) => p.destId === destId);

export const destinationOfProfile = (p: LocationProfile): Destination =>
  DESTINATIONS.find((d) => d.id === p.destId)!;

export const BOARD_LABEL: Record<Board, Tx> = {
  longboard:  { he: "לונגבורד",   en: "Longboard" },
  midlength:  { he: "מיד-לנגת׳",  en: "Mid-length" },
  shortboard: { he: "שורטבורד",   en: "Shortboard" },
};

export const LEVEL_LABEL: Record<Level, Tx> = {
  beginner:     { he: "מתחילים",  en: "Beginner" },
  intermediate: { he: "בינוני",   en: "Intermediate" },
  advanced:     { he: "מתקדמים", en: "Advanced" },
};

/** "Rights", "Lefts" or "Rights and lefts", for a place. */
export const directionLabel = (dirs: Direction[]): Tx =>
  dirs.length > 1
    ? { he: "ימינה ושמאלה", en: "Rights and lefts" }
    : dirs[0] === "right"
      ? { he: "גלים ימניים", en: "Rights" }
      : { he: "גלים שמאליים", en: "Lefts" };
