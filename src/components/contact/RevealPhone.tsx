"use client";

import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { contactPage } from "@/content/contact";
import { unscramble, type ScrambledPhone } from "@/lib/phone";

/**
 * Shows the phone / WhatsApp number only after a click. The number arrives
 * scrambled from the server, so it is not readable in the page code.
 */
export function RevealPhone({ data }: { data: ScrambledPhone }) {
  const [phone, setPhone] = useState<{ display: string; tel: string; wa: string } | null>(null);

  const reveal = () => {
    const display = unscramble(data.p, data.k);
    const wa = unscramble(data.w, data.k);
    setPhone({ display, tel: display.replace(/[^\d+]/g, ""), wa });
  };

  return (
    <div aria-live="polite">
      <AnimatePresence mode="wait" initial={false}>
        {!phone ? (
          <motion.button
            key="hidden"
            type="button"
            onClick={reveal}
            exit={{ opacity: 0, y: -8 }}
            className="group inline-flex items-center gap-3 rounded-full border border-current/25 px-5 py-3 font-medium whitespace-nowrap transition-colors hover:border-current"
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1" />
            </svg>
            <span aria-hidden className="tracking-[0.15em] opacity-60">•••• ••••</span>
            <span className="text-accent-soft group-hover:underline">{contactPage.showNumber}</span>
          </motion.button>
        ) : (
          <motion.div
            key="shown"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4"
          >
            <p className="font-serif text-4xl tracking-tight tabular-nums">{phone.display}</p>
            <div className="flex flex-wrap gap-2">
              <a href={`tel:${phone.tel}`} className="rounded-full bg-paper px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-accent hover:text-paper">
                {contactPage.call}
              </a>
              <a
                href={`https://wa.me/${phone.wa}?text=${encodeURIComponent(contactPage.whatsappGreeting)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-line-dark px-5 py-2.5 text-sm font-medium transition-colors hover:border-[#25D366] hover:bg-[#25D366] hover:text-ink"
              >
                {contactPage.whatsapp} ↗
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
