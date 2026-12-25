"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import gsap from "gsap";
import { DESTINATIONS } from "@/lib/clinics";
import { finishIntro, type IntroPhase } from "@/lib/intro";
import { GlobeStickers } from "@/components/ui/cobe-globe-stickers";

/** One lap: from the left edge, across the front, behind the globe and back to the front. */
const LAP = { from: 180, to: -270 };
const TILT = (-16 * Math.PI) / 180;

/**
 * The opening, three seconds: Omer's character from the app flies once around
 * the globe, comes to the middle and fades into the Ocean Athlete mark; Surf
 * Life Book and Ocean Monkeys slide up under it; then every logo lands in its
 * own place on the page. The logos are the page's own elements
 * (`data-logo="…"`), so nothing is swapped when they land. A tap skips to the
 * landing.
 */
export function Opening({ phase, page }: { phase: IntroPhase; page: RefObject<HTMLElement | null> }) {
  const tl = useRef<gsap.core.Timeline | null>(null);
  const globe = useRef<HTMLDivElement>(null);
  const rider = useRef<HTMLDivElement>(null);
  const markers = useMemo(() => DESTINATIONS.map((d) => ({ id: d.id, location: d.location, sticker: d.flag })), []);

  useEffect(() => {
    if (phase !== "play") return;
    let live = true;
    // The wordmark is measured, so give its font a moment to arrive.
    const fonts = Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 500))]);
    fonts.then(() => {
      const root = page.current, ball = globe.current, omer = rider.current;
      if (!live || !root || !ball || !omer) return;
      const box = root.getBoundingClientRect();
      const logo = (name: string) => root.querySelector<HTMLElement>(`[data-logo="${name}"]`)!;
      const [mark, word, slb, om] = ["mark", "word", "slb", "om"].map(logo);

      const R = ball.offsetWidth / 2;
      const midX = box.width / 2;
      const midY = box.height * 0.42;
      const big = Math.min(170, box.width * 0.42, box.height * 0.26);
      /** What it takes to move an element from its place on the page to a spot on the stage. */
      const from = (el: HTMLElement, x: number | null, y: number, scale: number) => {
        const r = el.getBoundingClientRect();
        return {
          x: x === null ? 0 : x - (r.left - box.left + r.width / 2),
          y: y - (r.top - box.top + r.height / 2),
          scale,
        };
      };
      const markBig = from(mark, midX, midY, big / mark.offsetHeight);
      const wordBig = from(word, midX, midY + big / 2 + 34, 2);
      // Measured before anything moves: a moved element would measure wrong.
      const rowY = midY + big / 2 + 104;
      const under = [slb, om].map((el) => from(el, null, rowY, 1).y);
      const below = [slb, om].map((el) => from(el, null, box.height + 40, 1).y);

      const lap = { a: LAP.from };
      const fly = () => {
        const a = (lap.a * Math.PI) / 180;
        const x = R * 1.02 * Math.cos(a), y = R * 0.4 * Math.sin(a);
        gsap.set(omer, {
          x: x * Math.cos(TILT) - y * Math.sin(TILT),
          y: x * Math.sin(TILT) + y * Math.cos(TILT),
          scale: 0.76 + 0.24 * Math.sin(a),
          zIndex: Math.sin(a) >= 0 ? 3 : 1,
        });
      };
      fly();
      gsap.set(mark, { ...markBig, rotation: -20, force3D: false });
      gsap.set(word, { ...wordBig, y: wordBig.y + 24, force3D: false });
      gsap.set([slb, om], { y: (i: number) => below[i], opacity: 1 });

      tl.current = gsap.timeline()
        .fromTo(ball, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.45, ease: "power3.out" }, 0)
        .fromTo(omer, { opacity: 0 }, { opacity: 1, duration: 0.2 }, 0.05)
        .to(lap, { a: LAP.to, duration: 1.35, ease: "sine.inOut", onUpdate: fly }, 0.05)
        // To the middle, and the world falls away behind him.
        .to(omer, { x: 0, y: 0, scale: big / omer.offsetHeight, duration: 0.35, ease: "power2.inOut" }, 1.4)
        .to(ball, { opacity: 0, scale: 0.7, duration: 0.35, ease: "power2.in" }, 1.4)
        // Face to mark: same size, same spot.
        .to(omer, { opacity: 0, duration: 0.45, ease: "power1.inOut" }, 1.72)
        .to(mark, { opacity: 1, rotation: 0, duration: 0.5, ease: "power2.out" }, 1.72)
        .to(word, { opacity: 1, y: wordBig.y, duration: 0.4, ease: "power3.out" }, 1.95)
        .to(slb, { y: under[0], duration: 0.55, ease: "back.out(1.3)" }, 2.0)
        .to(om, { y: under[1], duration: 0.55, ease: "back.out(1.3)" }, 2.1)
        // Everything finds its place while the page comes in around it.
        .addLabel("land", 2.85)
        .call(finishIntro, undefined, "land")
        .to([mark, word, slb, om], { x: 0, y: 0, scale: 1, duration: 0.55, ease: "power3.inOut", force3D: false }, "land")
        .set([mark, word, slb, om], { clearProps: "transform" });
    });
    return () => { live = false; };
  }, [phase, page]);

  // Only leaving the page stops it: it is still landing after it calls `finishIntro`.
  useEffect(() => () => { tl.current?.kill(); }, []);

  if (phase === "done") return null;
  return (
    <div
      className="absolute inset-0 z-30 cursor-pointer"
      onClick={() => {
        const t = tl.current;
        if (t && t.time() < t.labels.land) t.seek("land", false);
      }}
    >
      <div className="absolute inset-x-0 top-[42%] flex justify-center pointer-events-none" style={{ direction: "ltr" }}>
        <div className="absolute flex items-center justify-center" style={{ translate: "0 -50%" }}>
          <div ref={globe} className="relative z-[2]" style={{ width: "min(66vw, 380px, 44vh)", opacity: 0 }}>
            {/* The globe itself is see-through; this keeps him hidden while he is behind it. */}
            <div className="absolute inset-[12%] rounded-full bg-[#0c0f14]" />
            <GlobeStickers markers={markers} speed={0.055} fadeMs={150} />
          </div>
          <div
            ref={rider}
            className="absolute rounded-full overflow-hidden"
            style={{ width: 104, height: 104, opacity: 0, border: "5px solid #fff", boxShadow: "0 10px 28px rgba(0,0,0,0.28)" }}
          >
            <img src="/images/brand/omer-character.webp" alt="" className="w-full h-full object-cover" />
          </div>
        </div>
      </div>
    </div>
  );
}
