"use client";

import { motion } from "motion/react";
import { CalendarDays, Globe, House, Map as MapIcon } from "lucide-react";
import { useLang } from "@/lib/lang-context";

export type ViewId = "home" | "stage" | "destinations" | "calendar";

interface NavItem { id: ViewId; icon: typeof Globe; labelHe: string; labelEn: string }

const NAV: NavItem[] = [
  { id: "home",         icon: House,        labelHe: "בית",     labelEn: "Home"     },
  { id: "stage",        icon: Globe,        labelHe: "גלובוס",  labelEn: "Globe"    },
  { id: "destinations", icon: MapIcon,      labelHe: "יעדים",   labelEn: "Spots"    },
  { id: "calendar",     icon: CalendarDays, labelHe: "לוח שנה", labelEn: "Calendar" },
];

/**
 * Floating pill. Every tab keeps its label, so nobody has to guess what an
 * icon means; the ink pill slides to the active one.
 */
export function BottomNav({
  active, onChange,
}: { active: ViewId; onChange: (id: ViewId) => void }) {
  const { lang } = useLang();
  const he = lang === "he";

  return (
    <div
      className="fixed bottom-0 inset-x-0 z-50 flex justify-center px-3 pointer-events-none"
      style={{ paddingBottom: "max(16px, env(safe-area-inset-bottom))" }}
    >
      <motion.nav
        data-tour="nav"
        aria-label={he ? "ניווט ראשי" : "Main"}
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 280, damping: 26, delay: 0.15 }}
        className="flex items-center gap-0.5 p-1.5 rounded-full pointer-events-auto"
        style={{
          direction:            he ? "rtl" : "ltr",
          background:           "rgba(255,255,255,0.9)",
          backdropFilter:       "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          border:               "1px solid rgba(0,0,0,0.08)",
          boxShadow:            "0 8px 40px rgba(0,0,0,0.14), 0 1px 4px rgba(0,0,0,0.06)",
        }}
      >
        {NAV.map((item) => {
          const on = active === item.id;
          const Icon = item.icon;
          return (
            <motion.button
              key={item.id}
              data-tour={`nav-${item.id}`}
              whileTap={{ scale: 0.94 }}
              onClick={() => onChange(item.id)}
              aria-current={on ? "page" : undefined}
              className="relative flex items-center gap-1.5 rounded-full h-11 px-2.5 max-[359px]:px-1.5 sm:px-3.5 cursor-pointer border-0 outline-none select-none bg-transparent focus-visible:ring-2 focus-visible:ring-[var(--ink-faint)]"
              style={{ color: on ? "var(--canvas)" : "var(--ink-muted)", transition: "color 0.2s ease" }}
            >
              {on && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-full"
                  style={{ background: "var(--ink)" }}
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                />
              )}
              <Icon className="relative size-[18px] flex-shrink-0" strokeWidth={on ? 2.4 : 2} />
              <span className="relative whitespace-nowrap text-[12.5px] font-extrabold tracking-[-0.01em]">
                {he ? item.labelHe : item.labelEn}
              </span>
            </motion.button>
          );
        })}
      </motion.nav>
    </div>
  );
}
