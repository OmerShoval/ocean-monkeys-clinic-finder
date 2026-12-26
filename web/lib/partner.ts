import "server-only";
import { TRIP_FACTS, type LiveTrip } from "@/lib/trips";

/** Tags, scripts and entities out: just the words a visitor reads. */
const words = (html: string) =>
  html
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/\s+/g, " ");

/** The places-left line, which sits right under the trip's title. */
export function readPlaces(text: string): Pick<LiveTrip, "full" | "spotsLeft"> {
  const start = text.indexOf("Menu Close");
  if (start < 0) return {};
  const head = text.slice(start, start + 220);
  if (/הטיול מלא|הסדנה מלאה|ההרשמה נסגרה|SOLD OUT/i.test(head)) return { full: true };
  if (/מקום אחרון/.test(head)) return { full: false, spotsLeft: 1 };
  const left = head.match(/(\d{1,2}) מקומות (?:אחרונים|פנויים)/);
  if (left) return { full: false, spotsLeft: Number(left[1]) };
  if (/ה?הרשמה פתוחה/.test(head)) return { full: false };
  return {};
}

/** Prices written "USD 3100" on a trip page and "3100$" on its form. */
export function readPrice(text: string): number | undefined {
  const m = text.match(/USD\s*([\d,]{4,6})\s*לגולש/) ?? text.match(/([\d,]{4,6})\$\s*המחיר לגולש/);
  const n = m ? Number(m[1].replace(",", "")) : NaN;
  return n >= 1000 && n <= 20000 ? n : undefined;
}

/** null = the page is gone. Anything else that goes wrong throws. */
async function read(url: string): Promise<string | null> {
  const res = await fetch(url, { signal: AbortSignal.timeout(12_000) });
  if (res.status === 404 || res.status === 410) return null;
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  return words(await res.text());
}

/**
 * What Ocean Monkeys says today about every trip sold there. A line it cannot
 * read is left out, so the stored value stays. When their site is down this
 * throws, and the last good version of the page keeps being served; only a
 * build carries on with the stored values.
 */
export async function readPartner(): Promise<LiveTrip[]> {
  try {
    return await Promise.all(
      Object.entries(TRIP_FACTS)
        .filter(([, f]) => !f.own && f.page && f.book)
        .map(async ([id, f]) => {
          const [page, form] = await Promise.all([read(f.page!), read(f.book!)]);
          // When the page and the form disagree, never promise the lower price.
          const prices = [page, form].map((t) => (t ? readPrice(t) : undefined)).filter((n): n is number => !!n);
          if (new Set(prices).size > 1) console.warn(`[partner] ${id}: page and form prices differ: ${prices.join(" / ")}`);
          const places = page ? readPlaces(page) : {};
          if (places.full === undefined) console.warn(`[partner] ${id}: no places line found`);
          return { id, ...places, usd: prices.length ? Math.max(...prices) : undefined };
        }),
    );
  } catch (e) {
    if (process.env.NEXT_PHASE !== "phase-production-build") throw e;
    console.warn("[partner] not reachable during the build, using the stored values", e);
    return [];
  }
}
