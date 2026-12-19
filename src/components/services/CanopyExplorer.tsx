"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { HiddenSeed } from "@/components/discovery/HiddenSeed";
import { EcoTree } from "@/components/ecosystem/EcoTree";
import { TreeButton, TreeLink } from "@/components/ecosystem/Hotspot";
import { LeafGlyph } from "@/components/ecosystem/LeafGlyph";
import { capabilities, getCapability, type CapabilityId } from "@/content/ecosystem";
import { getService, services, servicesOn, servicesPage as t } from "@/content/services";
import { cn } from "@/lib/cn";
import { discover, useDiscovery } from "@/lib/discovery";
import { branches, crops, leafFor, place } from "@/lib/tree";
import { useQueryParam } from "@/lib/use-query-param";

const crop = crops.canopy;
const ease = [0.16, 1, 0.3, 1] as const;
const isCap = (v: string | null): v is CapabilityId => !!v && !!getCapability(v);

/**
 * The services page: the canopy as an explorable technology tree.
 * Hover or focus a leaf to show it in the panel; open it to view the service.
 * Branch filters, the capability nodes and a plain list view give the same
 * routes without the tree.
 */
export function CanopyExplorer() {
  const d = useDiscovery();
  const param = useQueryParam("branch");
  const [chosen, setChosen] = useState<CapabilityId | null | undefined>(undefined);
  const branch = chosen === undefined ? (isCap(param) ? param : null) : chosen;
  const [leaf, setLeaf] = useState<string | null>(null);
  const [view, setView] = useState<"tree" | "list">("tree");
  const pointerType = useRef<string>("mouse");

  useEffect(() => {
    if (branch) discover("branch", branch);
  }, [branch]);

  const pickBranch = (id: CapabilityId | null) => {
    setChosen(id);
    setLeaf(null);
  };

  const service = leaf ? getService(leaf) : undefined;
  const shownBranch = service ? service.capability : branch;

  return (
    <div className="flex flex-1 flex-col">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label={t.branchFilter} className="flex flex-wrap gap-1.5">
          {[{ id: null, label: t.allBranches } as const, ...capabilities].map((c) => {
            const on = branch === c.id;
            return (
              <button
                key={c.id ?? "all"}
                type="button"
                aria-pressed={on}
                onClick={() => pickBranch(c.id)}
                className={cn(
                  "rounded-full border px-3.5 py-1.5 text-sm transition-colors",
                  on ? "border-ink bg-ink text-paper" : "border-line text-ink/70 hover:border-forest/50 hover:text-ink",
                )}
              >
                {c.label}
              </button>
            );
          })}
        </div>
        <div role="group" aria-label={t.viewLabel} className="flex rounded-full border border-line p-1 text-sm">
          {(["tree", "list"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={cn("rounded-full px-3.5 py-1 transition-colors", view === v ? "bg-ink text-paper" : "text-ink/65 hover:text-ink")}
            >
              {v === "tree" ? t.treeView : t.listView}
            </button>
          ))}
        </div>
      </div>

      {view === "list" ? (
        <ServiceList branch={branch} discovered={d.service} />
      ) : (
        <div className="mt-5 grid flex-1 gap-6 lg:grid-cols-12 lg:items-center short:mt-3">
          {/* Briefing panel */}
          <div className="order-2 lg:order-1 lg:col-span-4 lg:self-start lg:pt-6 short:lg:pt-0">
            <div className="relative min-h-[17rem] rounded-[1.75rem] border border-line bg-paper-2/70 p-6 backdrop-blur-xl md:p-7 lg:max-h-[calc(100dvh-31rem)] lg:overflow-y-auto short:min-h-0 short:p-5 short:lg:max-h-[calc(100dvh-26.5rem)]" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={service?.slug ?? shownBranch ?? "legend"}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.35, ease }}
                >
                  {service ? (
                    <>
                      <p className="eyebrow flex items-center gap-2 !text-[0.66rem] text-forest">
                        <span className="font-mono">{service.number}</span> · {getCapability(service.capability)?.label}
                      </p>
                      <h2 className="mt-2.5 font-serif text-3xl leading-[1.05] md:text-[2.1rem]">{service.title}</h2>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted">{service.short}</p>
                      <p className="eyebrow mt-5 !text-[0.62rem] text-muted">{t.fruitsLabel}</p>
                      <ul className="mt-2 space-y-1.5 text-sm text-ink/85">
                        {service.outcomes.map((o) => (
                          <li key={o} className="flex gap-2.5">
                            <span aria-hidden className="mt-1.5 size-2 shrink-0 rounded-full bg-accent shadow-[0_0_0_3px_rgb(20_184_166/0.15)]" />
                            {o}
                          </li>
                        ))}
                      </ul>
                      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
                        <Link
                          href={`/services/${service.slug}`}
                          className="inline-flex items-center gap-2 rounded-full bg-forest px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-accent"
                        >
                          {t.explore} <span aria-hidden>→</span>
                        </Link>
                        <Link href={`/contact?type=${service.enquiry}&service=${service.slug}`} className="text-sm text-muted hover:text-ink hover:underline">
                          {t.discuss}
                        </Link>
                      </div>
                    </>
                  ) : shownBranch ? (
                    <BranchBrief id={shownBranch} discovered={d.service} onPreview={setLeaf} />
                  ) : (
                    <>
                      <p className="text-sm leading-relaxed text-muted">{t.explorerHint}</p>
                      <ul className="mt-4 divide-y divide-line border-y border-line">
                        {capabilities.map((c) => {
                          const list = servicesOn(c.id);
                          const found = list.filter((s) => d.service.includes(s.slug)).length;
                          return (
                            <li key={c.id}>
                              <button type="button" onClick={() => pickBranch(c.id)} className="group flex w-full items-baseline justify-between gap-4 py-1.5 text-left">
                                <span className="font-serif text-lg transition-colors group-hover:text-forest">{c.label}</span>
                                <span className="text-xs text-muted tabular-nums">
                                  {found}/{list.length}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                      <p className="mt-3 flex items-center gap-2 text-xs text-muted">
                        <LeafGlyph filled /> {t.discoveredCount(d.service.length, services.length)}
                      </p>
                    </>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Canopy */}
          <div className="order-1 lg:order-2 lg:col-span-8">
            <div
              className="relative mx-auto w-full lg:w-[min(100%,calc((100dvh-23.5rem)*1.514))]"
              style={{ aspectRatio: `${crop.w} / ${crop.h}` }}
              onPointerDown={(e) => (pointerType.current = e.pointerType)}
            >
              <EcoTree
                crop={crop}
                tone="light"
                backdrop
                activeBranch={shownBranch}
                activeLeaf={leaf}
                discovered={d.service}
                outlineUndiscovered
                className="absolute inset-0 size-full"
              />
              {branches.map((b) => {
                const cap = capabilities[b.index];
                const on = branch === b.id;
                return (
                  <TreeButton
                    key={b.id}
                    at={b.tip}
                    crop={crop}
                    label={cap.label}
                    side="center"
                    showLabel
                    active={on}
                    aria-pressed={on}
                    labelClassName="max-sm:hidden"
                    onClick={() => pickBranch(on ? null : b.id)}
                  />
                );
              })}
              {services.map((s) => {
                const geo = leafFor(s.slug);
                if (!geo) return null;
                const dimmed = !!shownBranch && geo.branch.id !== shownBranch;
                return (
                  <TreeLink
                    key={s.slug}
                    at={{ x: geo.leaf.cx, y: geo.leaf.cy }}
                    crop={crop}
                    href={`/services/${s.slug}`}
                    label={s.title}
                    size="sm"
                    side={geo.branch.index < 3 ? "left" : "right"}
                    active={leaf === s.slug}
                    className={cn(dimmed && "opacity-40")}
                    labelClassName="max-sm:hidden"
                    onMouseEnter={() => setLeaf(s.slug)}
                    onFocus={() => setLeaf(s.slug)}
                    onClick={(e) => {
                      // Touch: the first tap briefs the panel, the second opens the page.
                      const touchy = pointerType.current !== "mouse" && e.detail !== 0;
                      if (touchy && leaf !== s.slug) {
                        e.preventDefault();
                        setLeaf(s.slug);
                      }
                    }}
                  />
                );
              })}
              <HiddenSeed id="canopy" tone="light" style={place({ x: 610, y: 150 }, crop)} placement="bottom" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function BranchBrief({ id, discovered, onPreview }: { id: CapabilityId; discovered: string[]; onPreview: (slug: string) => void }) {
  const cap = getCapability(id)!;
  const list = servicesOn(id);
  return (
    <>
      <p className="eyebrow !text-[0.66rem] text-forest">
        {t.branchLabel} · {list.length}
      </p>
      <h2 className="mt-2 font-serif text-4xl leading-tight">{cap.label}</h2>
      <p className="mt-2 text-sm leading-relaxed text-muted">{cap.blurb}</p>
      <ul className="mt-4 space-y-1">
        {list.map((s) => (
          <li key={s.slug}>
            <Link
              href={`/services/${s.slug}`}
              onMouseEnter={() => onPreview(s.slug)}
              className="group -mx-2 flex items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-paper"
            >
              <LeafGlyph filled={discovered.includes(s.slug)} />
              <span className="font-mono text-xs text-muted">{s.number}</span>
              <span className="flex-1 text-sm font-medium">{s.title}</span>
              <span aria-hidden className="text-ink/35 group-hover:text-forest">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

/** The accessible, tree-free route to every service. */
function ServiceList({ branch, discovered }: { branch: CapabilityId | null; discovered: string[] }) {
  const shown = branch ? capabilities.filter((c) => c.id === branch) : capabilities;
  return (
    <div className="mt-6 grid flex-1 content-start gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
      {shown.map((c) => (
        <section key={c.id} aria-labelledby={`list-${c.id}`} className="border-t border-line pt-3">
          <h2 id={`list-${c.id}`} className="font-serif text-2xl">
            {c.label}
          </h2>
          <p className="mt-1 text-xs text-muted">{c.blurb}</p>
          <ul className="mt-2">
            {servicesOn(c.id).map((s) => (
              <li key={s.slug}>
                <Link href={`/services/${s.slug}`} className="group flex items-center gap-3 py-1.5">
                  <LeafGlyph filled={discovered.includes(s.slug)} />
                  <span className="font-mono text-xs text-muted">{s.number}</span>
                  <span className="text-sm font-medium group-hover:text-forest">{s.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
