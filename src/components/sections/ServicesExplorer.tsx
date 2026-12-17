"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useState } from "react";
import { BrikkhyaaTree } from "@/components/brand/BrikkhyaaTree";
import { serviceGroups, services, servicesPage, type Service, type ServiceGroup } from "@/content/services";

const ease = [0.16, 1, 0.3, 1] as const;

/** Services page body: the canopy, with a panel that follows the hovered leaf. */
export function ServicesExplorer() {
  const [active, setActive] = useState<Service | null>(null);
  const groups = Object.keys(serviceGroups) as ServiceGroup[];

  return (
    <div className="grid flex-1 gap-8 lg:grid-cols-12 lg:items-center">
      {/* Panel */}
      <div className="order-2 lg:order-1 lg:col-span-4">
        <div className="relative hidden min-h-[13rem] rounded-[1.5rem] border border-line bg-paper-2 p-6 md:p-7 lg:block">
          <AnimatePresence mode="wait" initial={false}>
            {active ? (
              <motion.div key={active.slug} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease }}>
                <p className="eyebrow flex items-center gap-2 text-forest">
                  <span className="font-mono">{active.number}</span> · {serviceGroups[active.group].label}
                </p>
                <h2 className="mt-3 font-serif text-3xl leading-[1.05] tracking-tight md:text-4xl">{active.title}</h2>
                <p className="mt-3 text-muted">{active.short}</p>
                <p className="eyebrow mt-5 text-accent">{servicesPage.explore} →</p>
              </motion.div>
            ) : (
              <motion.div key="legend" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
                <p className="text-sm text-muted">{servicesPage.explorerHint}</p>
                <ul className="mt-5 space-y-3">
                  {groups.map((g) => (
                    <li key={g} className="flex items-baseline justify-between gap-4 border-b border-line pb-3 last:border-0">
                      <span className="font-serif text-2xl">{serviceGroups[g].label}</span>
                      <span className="text-sm text-muted tabular-nums">{services.filter((s) => s.group === g).length}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Phones: leaves are small, so list every service too. */}
        <div className="mt-8 lg:hidden">
          <p className="eyebrow mb-3 text-muted">{servicesPage.listLabel}</p>
          <ul className="divide-y divide-line border-y border-line">
            {services.map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="flex items-baseline gap-3 py-3">
                  <span className="font-mono text-xs text-muted">{s.number}</span>
                  <span className="font-medium">{s.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Canopy */}
      <div className="order-1 lg:order-2 lg:col-span-8">
        <BrikkhyaaTree variant="canopy" onActiveChange={setActive} className="mx-auto h-auto max-h-[calc(100dvh-16rem)] w-full overflow-visible" />
      </div>
    </div>
  );
}
