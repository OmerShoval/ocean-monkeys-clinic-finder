"use client";

import { AnimatePresence } from "motion/react";
import type { ViewId } from "@/components/bottom-nav";
import { Welcome } from "@/components/onboarding/welcome";
import { Tour } from "@/components/onboarding/tour";
import { Quiz } from "@/components/onboarding/quiz";

export type OnboardingMode = "none" | "welcome" | "tour" | "quiz";

/**
 * The first-visit flow. A welcome screen offers two ways in: a guided tour
 * that points at every button, or three questions that end in a destination.
 * Both can be reopened any time from the "?" button.
 */
export function Onboarding({
  mode, onMode, onView, onSheet, onReveal,
}: {
  mode: OnboardingMode;
  onMode: (m: OnboardingMode) => void;
  /** Switch the app to a view (the tour walks through all three). */
  onView: (v: ViewId) => void;
  /** Open a destination's sheet over the globe, or close it with null. */
  onSheet: (destId: string | null) => void;
  /** Leave onboarding and show a destination on the globe. */
  onReveal: (destId: string) => void;
}) {
  return (
    <AnimatePresence>
      {mode === "welcome" && (
        <Welcome
          key="welcome"
          onTour={() => { onView("stage"); onSheet(null); onMode("tour"); }}
          onQuiz={() => onMode("quiz")}
          onSkip={() => onMode("none")}
        />
      )}
      {mode === "tour" && (
        <Tour
          key="tour"
          onView={onView}
          onSheet={onSheet}
          onDone={(next) => { onSheet(null); onView("stage"); onMode(next === "quiz" ? "quiz" : "none"); }}
        />
      )}
      {mode === "quiz" && (
        <Quiz
          key="quiz"
          onClose={() => onMode("none")}
          onReveal={(id) => { onMode("none"); onReveal(id); }}
        />
      )}
    </AnimatePresence>
  );
}
