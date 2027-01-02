"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { CircleHelp } from "lucide-react";
import { BottomNav, type ViewId } from "@/components/bottom-nav";
import { HomeView }       from "@/components/home-view";
import { StageView }      from "@/components/stage-view";
import { CategoriesView } from "@/components/categories-view";
import { CalendarView }   from "@/components/calendar-view";
import { DestinationSheet } from "@/components/destination-sheet";
import { Onboarding, type OnboardingMode } from "@/components/onboarding/onboarding";
import { DESTINATIONS, destinationOf } from "@/lib/clinics";
import { applyLive, type LiveTrip } from "@/lib/trips";
import { VIEW_HASH, currentView, dropLinkedClinic, openView, useLinkedClinic, useView } from "@/lib/view-route";
import { rewindIntro, useIntro } from "@/lib/intro";
import { LangProvider, useLang } from "@/lib/lang-context";

const ORDER: ViewId[] = ["home", "stage", "destinations", "calendar"];
/** Set once a visitor has met the clinics' welcome screen, so it greets them only once. */
const SEEN_KEY = "om:onboarded";

/** Home and the globe share one title spot, so between those two we only fade. */
type Move = { dir: number; fade: boolean };
const SLIDE = {
  enter: ({ dir, fade }: Move) => ({ opacity: 0, x: fade ? 0 : dir * 36 }),
  rest:  { opacity: 1, x: 0 },
  leave: ({ dir, fade }: Move) => ({ opacity: 0, x: fade ? 0 : dir * -36 }),
};

const roundBtn: React.CSSProperties = {
  width:                44,
  height:               44,
  background:           "rgba(255,255,255,0.88)",
  backdropFilter:       "blur(16px)",
  WebkitBackdropFilter: "blur(16px)",
  boxShadow:            "0 2px 12px rgba(0,0,0,0.14)",
  color:                "var(--ink)",
};

/** Language switch and, in the clinics, the "show me around again" button. */
function TopControls({ onHelp }: { onHelp?: () => void }) {
  const { lang, setLang } = useLang();
  const he = lang === "he";
  return (
    <div
      data-tour="top-controls"
      className="fixed z-50 flex items-center gap-2"
      style={{ top: "max(18px, calc(env(safe-area-inset-top) + 12px))", left: 16, direction: "ltr" }}
    >
      <button
        onClick={() => setLang(he ? "en" : "he")}
        aria-label={he ? "Switch to English" : "עברית"}
        className="flex items-center justify-center rounded-full text-[12px] font-black border-0 cursor-pointer select-none tracking-[0.02em]"
        style={roundBtn}
      >
        {he ? "EN" : "עב"}
      </button>
      {onHelp && (
        <button
          onClick={onHelp}
          aria-label={he ? "סיור והמלצה" : "Tour and recommendation"}
          className="flex items-center justify-center rounded-full border-0 cursor-pointer select-none"
          style={roundBtn}
        >
          <CircleHelp className="size-[19px]" strokeWidth={2.2} />
        </button>
      )}
    </div>
  );
}

function AppShell() {
  const view = useView();
  /** The opening has the screen to itself: controls arrive with the page. */
  const opening = useIntro() !== "done" && view === "home";
  /** Destination the globe is turned to. */
  const [focusId, setFocusId] = useState<string | null>(null);
  /** Destination whose sheet is open over the globe. */
  const [openId, setOpenId] = useState<string | null>(null);
  /** The date picked on the home page, when the sheet should open on that one. */
  const [openClinicId, setOpenClinicId] = useState<string>();
  /** The clinic a link asked for: it opens by itself, on the tab that books it. */
  const linked = useLinkedClinic();
  /** The screen on show and the one before it: which way the next one slides in. */
  const [trail, setTrail] = useState<{ view: ViewId; prev: ViewId }>({ view, prev: view });
  if (trail.view !== view) {
    setTrail({ view, prev: trail.view });
    // The globe lets go of its destination when you leave it.
    if (view !== "stage") { setFocusId(null); setOpenId(null); setOpenClinicId(undefined); }
  }
  const [mode, setMode] = useState<OnboardingMode>("none");
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimer = () => { if (openTimer.current) clearTimeout(openTimer.current); };

  const go = openView;

  /** Turn the globe to a destination, then open its sheet once it has landed. */
  const reveal = useCallback((id: string, delay = 700) => {
    clearTimer();
    setFocusId(id);
    if (delay <= 0) setOpenId(id);
    else openTimer.current = setTimeout(() => setOpenId(id), delay);
  }, []);

  const release = useCallback(() => { clearTimer(); setFocusId(null); }, []);

  /** Used by the tour: open a sheet (or close it) without waiting. */
  const setSheet = useCallback((id: string | null) => {
    clearTimer();
    setFocusId(id);
    setOpenId(id);
  }, []);

  // A destination still waiting to open must not open over another screen.
  useEffect(() => { if (view !== "stage") clearTimer(); }, [view]);
  useEffect(() => clearTimer, []);

  // The coaching and Saladita pages read this to know where "back" leads.
  useEffect(() => {
    const leave = () => { try { sessionStorage.setItem("om:left", window.location.hash); } catch { /* private mode */ } };
    window.addEventListener("pagehide", leave);
    return () => window.removeEventListener("pagehide", leave);
  }, []);

  // Phones often bring the whole page back as it was left. Home then starts
  // over, before its first frame shows, so its opening plays that time too.
  const [visit, setVisit] = useState(0);
  useEffect(() => {
    const again = (e: PageTransitionEvent) => {
      if (!e.persisted) return;
      flushSync(() => {
        rewindIntro();
        setVisit((n) => n + 1);
        // A trip left open over home would cover it; over the globe it stays.
        if (currentView() === "home") { setOpenId(null); setOpenClinicId(undefined); }
      });
    };
    window.addEventListener("pageshow", again);
    return () => window.removeEventListener("pageshow", again);
  }, []);

  // First time at the globe: let it arrive, then greet. `?welcome` always greets.
  useEffect(() => {
    if (view !== "stage") return;
    const forced = new URLSearchParams(window.location.search).has("welcome");
    let seen = false;
    try { seen = !!window.localStorage.getItem(SEEN_KEY); } catch { /* private mode */ }
    if (seen && !forced) return;
    const t = setTimeout(() => setMode("welcome"), 900);
    return () => clearTimeout(t);
  }, [view]);

  const changeMode = useCallback((next: OnboardingMode) => {
    if (next !== "welcome") {
      try { window.localStorage.setItem(SEEN_KEY, "1"); } catch { /* private mode */ }
    }
    setMode(next);
  }, []);

  const dir = ORDER.indexOf(view) >= ORDER.indexOf(trail.prev) ? 1 : -1;
  const move: Move = { dir, fade: [view, trail.prev].every((v) => v === "home" || v === "stage") };
  const open = DESTINATIONS.find((d) => d.id === (openId ?? (linked && destinationOf(linked)?.id)));

  return (
    <div className="fixed inset-0 overflow-hidden" style={{ background: "var(--canvas)" }}>
      {!opening && <TopControls onHelp={view === "home" ? undefined : () => changeMode("welcome")} />}

      <AnimatePresence mode="wait" custom={move}>
        <motion.div
          key={view}
          custom={move}
          variants={SLIDE}
          initial="enter"
          animate="rest"
          exit="leave"
          transition={{ duration: 0.26, ease: [0.32, 0, 0.24, 1] }}
          className="absolute inset-0"
        >
          {view === "home" && (
            <HomeView
              key={visit}
              clinicsHref={VIEW_HASH.stage}
              allTripsHref={VIEW_HASH.destinations}
              onTrip={(id, clinicId) => { setOpenClinicId(clinicId); setOpenId(id); }}
              onRecommend={() => changeMode("quiz")}
            />
          )}
          {view === "stage" && (
            <StageView
              focusId={focusId}
              frozen={!!focusId || !!openId}
              onMarker={(id) => reveal(id, 0)}
              onChip={(id) => reveal(id)}
              onRelease={release}
              onRecommend={() => changeMode("quiz")}
            />
          )}
          {view === "destinations" && <CategoriesView />}
          {view === "calendar"     && <CalendarView />}
        </motion.div>
      </AnimatePresence>

      {!opening && <BottomNav active={view} onChange={go} />}

      {/* The globe's destination sheet lives here so the tour and the
          recommendation can open it too. */}
      <AnimatePresence>
        {open && (
          <DestinationSheet key={open.id} destination={open} initialClinicId={openId ? openClinicId : linked ?? undefined} initialTab={openId ? "info" : "join"} onClose={() => { dropLinkedClinic(); setOpenId(null); setOpenClinicId(undefined); }} />
        )}
      </AnimatePresence>

      <Onboarding
        mode={mode}
        onMode={changeMode}
        onView={go}
        onSheet={setSheet}
        onReveal={(id) => { go("stage"); reveal(id, 900); }}
      />
    </div>
  );
}

export function Site({ live }: { live: LiveTrip[] }) {
  // Before anything draws, on the server and in the browser alike.
  useState(() => applyLive(live));
  return (
    <LangProvider>
      <AppShell />
    </LangProvider>
  );
}
