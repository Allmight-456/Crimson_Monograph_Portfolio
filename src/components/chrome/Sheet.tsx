"use client";

import { X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { usePrefersReducedMotion } from "@/components/fx/ChapterTransition";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  onPanelEnter?: () => void;
  onPanelLeave?: () => void;
  label: string;
  /** Edge the sheet slides in from. */
  from: "bottom" | "right";
  children: ReactNode;
};

const EASE = [0.22, 1, 0.36, 1] as const;

/** The paper sheet both reading panels are set on. */
export function Sheet({ open, onClose, onPanelEnter, onPanelLeave, label, from, children }: SheetProps) {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onClose]);

  const away = reduced ? { opacity: 0 } : from === "right" ? { x: "100%" } : { y: "100%" };
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key={label}
          role="dialog"
          aria-modal="true"
          aria-label={label}
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0.01 : 0.3 }}
          className={`fixed inset-x-0 top-12 bottom-0 z-50 flex overflow-hidden bg-ink/70 sm:top-14 ${from === "right" ? "justify-end" : "items-end"}`}
        >
          <motion.div
            data-lenis-prevent
            onClick={(e) => e.stopPropagation()}
            onMouseEnter={onPanelEnter}
            onMouseLeave={onPanelLeave}
            initial={away}
            animate={reduced ? { opacity: 1 } : { x: 0, y: 0 }}
            exit={away}
            transition={{ duration: reduced ? 0.01 : 0.55, ease: EASE }}
            className={`relative isolate h-full overflow-y-auto overscroll-contain bg-parchment text-ink ${from === "right" ? "w-full max-w-[880px]" : "w-full"}`}
          >
            <div className="pointer-events-none sticky top-0 z-20 h-0">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="pointer-events-auto absolute top-4 right-4 inline-flex h-11 w-11 items-center justify-center border border-crimson bg-parchment text-crimson transition-colors hover:bg-crimson hover:text-ivory sm:top-6 sm:right-6"
              >
                <X className="h-5 w-5" strokeWidth={1.5} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
