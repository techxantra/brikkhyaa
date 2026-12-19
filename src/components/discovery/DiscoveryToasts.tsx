"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";
import { discoveryCopy } from "@/content/ecosystem";
import { onDiscoveryEvent, type DiscoveryEvent } from "@/lib/discovery";

type Toast = DiscoveryEvent & { key: number };

/** Quiet notes when a mark is earned. Announced politely to screen readers. */
export function DiscoveryToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    let n = 0;
    const timers = new Set<ReturnType<typeof setTimeout>>();
    const off = onDiscoveryEvent((e) => {
      const key = ++n;
      setToasts((list) => [...list.slice(-2), { ...e, key }]);
      const timer = setTimeout(() => {
        timers.delete(timer);
        setToasts((list) => list.filter((x) => x.key !== key));
      }, 5200);
      timers.add(timer);
    });
    return () => {
      off();
      timers.forEach(clearTimeout);
    };
  }, []);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed right-3 bottom-[calc(6.5rem+env(safe-area-inset-bottom))] z-[55] flex w-[min(22rem,calc(100%-1.5rem))] flex-col gap-2 md:right-6 md:bottom-16"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => (
          <motion.div
            key={t.key}
            layout
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, transition: { duration: 0.25 } }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-line-dark bg-ink/95 p-3 pr-4 text-paper shadow-[0_20px_50px_-20px_rgb(0_0_0/0.6)] backdrop-blur"
          >
            <span aria-hidden className="relative grid size-10 shrink-0 place-items-center rounded-full bg-forest">
              <span className="absolute inset-0 animate-ping rounded-full bg-accent-soft/30 [animation-iteration-count:2]" />
              <svg viewBox="0 0 24 24" className="relative size-5" fill="none" stroke="currentColor" strokeWidth="1.6">
                <circle cx="12" cy="12" r="7.5" />
                <circle cx="12.8" cy="12.8" r="3.6" />
                <path d="M13.5 10.5 19 5" />
              </svg>
            </span>
            <span>
              <span className="eyebrow block !text-[0.62rem] text-accent-soft">{discoveryCopy.unlocked}</span>
              <span className="block font-serif text-xl leading-tight">{t.name}</span>
              <span className="block text-xs text-paper/60">{t.body}</span>
            </span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
