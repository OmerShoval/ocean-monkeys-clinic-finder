import { nextClinicOf, type Clinic, type Destination, type Level } from "@/lib/clinics";
import {
  BOARD_LABEL, PROFILES, destinationOfProfile, directionLabel,
  type Board, type Direction, type LocationProfile, type Tx,
} from "@/lib/locations";

/** The three answers the "recommend for me" flow collects. */
export interface Answers {
  board: Board | "any";
  direction: Direction | "any";
  level: Level;
}

export type ReasonTone = "good" | "ok" | "warn";
export interface Reason { tone: ReasonTone; text: Tx }

export interface Match {
  destination: Destination;
  profile: LocationProfile;
  /** 0–100. */
  score: number;
  reasons: Reason[];
  /** The next trip there, when one is on the books. */
  next?: Clinic;
}

const RANK: Record<Level, number> = { beginner: 0, intermediate: 1, advanced: 2 };

/** Board fit, out of 45. `null` = this board has no place on this wave. */
function boardFit(p: LocationProfile, a: Answers): { pts: number; reason: Reason } | null {
  if (a.board === "any") {
    const names = p.boards.map((b) => BOARD_LABEL[b]);
    return {
      pts: 34,
      reason: {
        tone: "ok",
        text: {
          he: `הגלשנים שמתאימים כאן: ${names.map((n) => n.he).join(", ")}`,
          en: `Boards that fit here: ${names.map((n) => n.en).join(", ")}`,
        },
      },
    };
  }
  if (!p.boards.includes(a.board)) return null;

  const name = BOARD_LABEL[a.board];
  const min = p.boardMinLevel?.[a.board];
  if (min && RANK[a.level] < RANK[min]) {
    return {
      pts: 14,
      reason: {
        tone: "warn",
        text: p.boardNote ?? { he: `${name.he} כאן דורש ניסיון רב`, en: `${name.en} here takes a lot of experience` },
      },
    };
  }

  const only = p.boards.length === 1;
  // A mid-length rider gets Omer's own order of places as a tie-breaker.
  const pts = a.board === "midlength" ? 41 + (p.midlengthRank ?? 0) : 45;
  return {
    pts,
    reason: {
      tone: "good",
      text: only
        ? { he: `גל של ${name.he}, וזה בדיוק הגלשן שלכם`, en: `A ${name.en.toLowerCase()} wave, and that is your board` }
        : { he: `${name.he} מתאים לגל הזה`, en: `A ${name.en.toLowerCase()} suits this wave` },
    },
  };
}

/** Level fit, out of 30. `null` = not a trip for this level. */
function levelFit(p: LocationProfile, a: Answers): { pts: number; reason: Reason } | null {
  if (!p.levels.includes(a.level)) return null;
  if (p.sweet.includes(a.level)) {
    return { pts: 30, reason: { tone: "good", text: { he: "בדיוק ברמה שלכם", en: "Right at your level" } } };
  }
  const stretch = p.sweet.every((l) => RANK[l] > RANK[a.level]);
  return {
    pts: 20,
    reason: {
      tone: "ok",
      text: stretch
        ? { he: "אפשרי ברמה שלכם, ויאתגר אתכם", en: "Doable at your level, and it will stretch you" }
        : { he: "אפשרי ברמה שלכם, והגל כאן רגוע יותר", en: "Doable at your level, and the wave here is mellower" },
    },
  };
}

/** Direction fit, out of 25. Never rules a place out. */
function directionFit(p: LocationProfile, a: Answers): { pts: number; reason: Reason } {
  const label = directionLabel(p.directions);
  if (a.direction === "any") return { pts: 19, reason: { tone: "ok", text: label } };
  if (p.directions.length > 1) {
    return {
      pts: 20,
      reason: {
        tone: "good",
        text: a.direction === "right"
          ? { he: "יש כאן ימניים, וגם שמאליים", en: "There are rights here, and lefts too" }
          : { he: "יש כאן שמאליים, וגם ימניים", en: "There are lefts here, and rights too" },
      },
    };
  }
  if (p.directions[0] === a.direction) {
    return {
      pts: 25,
      reason: {
        tone: "good",
        text: a.direction === "right"
          ? { he: "גלים ימניים, כמו שאתם אוהבים", en: "Rights, the way you like them" }
          : { he: "גלים שמאליים, כמו שאתם אוהבים", en: "Lefts, the way you like them" },
      },
    };
  }
  return {
    pts: 4,
    reason: {
      tone: "warn",
      text: a.direction === "right"
        ? { he: "הגל כאן שמאלי, לא הצד שביקשתם", en: "The wave here is a left, not the side you asked for" }
        : { he: "הגלים כאן ימניים, לא הצד שביקשתם", en: "The waves here are rights, not the side you asked for" },
    },
  };
}

/**
 * Every place that suits the answers, best first. A place is left out when the
 * board has no business on its wave or the level is wrong; direction only
 * moves the score. If nothing survives, the level filter stays and the board
 * filter is dropped, so there is always something honest to show.
 */
export function recommend(a: Answers, today: string): Match[] {
  const build = (strictBoard: boolean): Match[] =>
    PROFILES.flatMap((p) => {
      const level = levelFit(p, a);
      if (!level) return [];
      const board = boardFit(p, a);
      if (!board && strictBoard) return [];
      const direction = directionFit(p, a);
      const destination = destinationOfProfile(p);
      const boardReason: Reason = board?.reason ?? {
        tone: "warn",
        text: p.boardNote ?? { he: "הגלשן שלכם פחות מתאים לגל הזה", en: "Your board is not the best fit for this wave" },
      };
      return [{
        destination,
        profile: p,
        score: Math.min(100, (board?.pts ?? 0) + level.pts + direction.pts),
        reasons: [boardReason, direction.reason, level.reason],
        next: nextClinicOf(destination, today),
      }];
    });

  const strict = build(true);
  const list = strict.length ? strict : build(false);

  // Best score first; on a tie, the place you can actually book soonest.
  return list.sort((x, y) => {
    if (y.score !== x.score) return y.score - x.score;
    const xs = x.next && !x.next.tba ? x.next.start : "9999";
    const ys = y.next && !y.next.tba ? y.next.start : "9999";
    return xs.localeCompare(ys);
  });
}
