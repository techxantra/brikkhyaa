"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { HiddenSeed } from "@/components/discovery/HiddenSeed";
import { EcoTree } from "@/components/ecosystem/EcoTree";
import { TreeButton } from "@/components/ecosystem/Hotspot";
import { about } from "@/content/about";
import { stages, type StageId } from "@/content/ecosystem";
import { cn } from "@/lib/cn";
import { discover, useDiscovery } from "@/lib/discovery";
import { crops, place, roots } from "@/lib/tree";

const crop = crops.roots;
const ease = [0.16, 1, 0.3, 1] as const;

/**
 * Underground: the four roots of how we work. The roots are tabs: select one
 * (or use the arrow keys) and it lights up, nutrients flow up it, and the
 * panel explains the stage.
 */
export function RootExplorer() {
  const d = useDiscovery();
  const [active, setActive] = useState<StageId>("understand");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = stages.findIndex((s) => s.id === active);
  const stage = stages[index];
  const t = about.roots;

  useEffect(() => {
    discover("stage", active);
  }, [active]);

  const go = (i: number, focus = false) => {
    const k = (i + stages.length) % stages.length;
    setActive(stages[k].id);
    if (focus) tabs.current[k]?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    const keys: Record<string, number> = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: stages.length - 1 };
    if (e.key in keys) {
      e.preventDefault();
      go(keys[e.key], true);
    }
  };

  return (
    <div className="relative grid gap-6 lg:grid-cols-12 lg:items-center">

      {/* Stage panel */}
      <div className="order-2 lg:order-1 lg:col-span-4">
        <div
          role="tabpanel"
          id="root-panel"
          aria-labelledby={`root-tab-${stage.id}`}
          className="relative rounded-[1.75rem] border border-line bg-paper p-6 shadow-[0_30px_60px_-40px_rgb(11_31_23/0.3)] md:p-7 short:min-h-0 short:p-5"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={stage.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease }}>
              <p className="eyebrow flex items-center gap-2 !text-[0.66rem] text-forest">
                {t.stepLabel(index + 1)} · <span className="text-muted">{stage.tag}</span>
              </p>
              <h3 className="mt-2 font-serif text-4xl leading-none short:text-3xl">{stage.name}</h3>
              <p className="mt-3 text-ink/85">{stage.body}</p>
              <p className="mt-2 hidden text-sm leading-relaxed text-muted max-lg:block [@media(min-height:62rem)]:block">{stage.detail}</p>
            </motion.div>
          </AnimatePresence>
          <div className="mt-5 flex items-center justify-between gap-3 short:mt-3">
            <div className="flex gap-1.5" aria-hidden>
              {stages.map((s) => (
                <span
                  key={s.id}
                  className={cn(
                    "h-1 rounded-full transition-all duration-500",
                    s.id === active ? "w-6 bg-forest" : d.stage.includes(s.id) ? "w-2.5 bg-forest/40" : "w-2.5 bg-line",
                  )}
                />
              ))}
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => go(index - 1)}
                aria-label={t.prev}
                className="grid size-9 place-items-center rounded-full border border-line text-muted transition-colors hover:border-forest hover:text-ink"
              >
                <span aria-hidden>←</span>
              </button>
              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label={t.next}
                className="grid size-9 place-items-center rounded-full border border-line text-muted transition-colors hover:border-forest hover:text-ink"
              >
                <span aria-hidden>→</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* The roots */}
      <div className="order-1 max-sm:px-7 lg:order-2 lg:col-span-8">
        <p className="sr-only">{t.keyboardHint}</p>
        <div
          role="tablist"
          aria-label={t.eyebrow}
          onKeyDown={onKey}
          className="relative mx-auto w-full lg:w-[min(100%,calc((100dvh-34rem)*3.03))] short:lg:w-[min(100%,calc((100dvh-29rem)*3.03))]"
          style={{ aspectRatio: `${crop.w} / ${crop.h}` }}
        >
          <EcoTree crop={crop} tone="light" canopy={false} trunkStub rootsVisible activeRoot={active} life={false} className="absolute inset-0 size-full" style={{ overflow: "hidden" }} />
          {roots.map((r, i) => {
            const s = stages[i];
            const on = s.id === active;
            return (
              <TreeButton
                key={r.id}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                at={r.tip}
                crop={crop}
                label={
                  <>
                    <span className="mr-1 font-mono opacity-60">0{i + 1}</span> {s.name}
                  </>
                }
                side="center"
                showLabel
                labelClassName={on ? undefined : "max-sm:opacity-0"}
                active={on}
                role="tab"
                id={`root-tab-${s.id}`}
                aria-selected={on}
                aria-controls="root-panel"
                tabIndex={on ? 0 : -1}
                onClick={() => setActive(s.id)}
              />
            );
          })}
          <HiddenSeed id="roots" tone="light" style={place({ x: 300, y: 790 }, crop)} placement="top" />
        </div>
      </div>
    </div>
  );
}
