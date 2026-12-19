"use client";

/**
 * The optional discovery layer: which services, branches, roots and hidden
 * facts a visitor has found, kept in localStorage only (never sent anywhere).
 * Read it with `useDiscovery()`; record finds with `discover()`.
 */
import { useSyncExternalStore } from "react";
import { badges, capabilityIds, facts, stages, type DiscoveryProgress } from "@/content/ecosystem";
import { services } from "@/content/services";

export type DiscoveryKind = "service" | "branch" | "stage" | "fact";

export type DiscoveryState = {
  service: string[];
  branch: string[];
  stage: string[];
  fact: string[];
  explored: boolean;
  /** Visitor chose to hide hints (hidden seeds and toasts). */
  quiet: boolean;
};

export type DiscoveryEvent = { type: "badge"; id: string; name: string; body: string };

const KEY = "brikkhyaa-discovery-v1";

const known: Record<DiscoveryKind, Set<string>> = {
  service: new Set(services.map((s) => s.slug)),
  branch: new Set<string>(capabilityIds),
  stage: new Set<string>(stages.map((s) => s.id)),
  fact: new Set<string>(facts.map((x) => x.id)),
};

export const totals = { service: known.service.size, branch: known.branch.size, stage: known.stage.size, fact: known.fact.size };
const TOTAL = totals.service + totals.branch + totals.stage + totals.fact + 1;

const EMPTY: DiscoveryState = { service: [], branch: [], stage: [], fact: [], explored: false, quiet: false };

let cache: DiscoveryState | null = null;
const listeners = new Set<() => void>();
const eventListeners = new Set<(e: DiscoveryEvent) => void>();

function read(): DiscoveryState {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<DiscoveryState> | null;
    if (!raw || typeof raw !== "object") return (cache = EMPTY);
    const list = (k: DiscoveryKind) => (Array.isArray(raw[k]) ? [...new Set(raw[k])].filter((x) => typeof x === "string" && known[k].has(x)) : []);
    cache = {
      service: list("service"),
      branch: list("branch"),
      stage: list("stage"),
      fact: list("fact"),
      explored: raw.explored === true,
      quiet: raw.quiet === true,
    };
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function write(next: DiscoveryState) {
  const before = earnedIds(read());
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private mode: progress lasts for this visit only */
  }
  listeners.forEach((l) => l());
  if (!next.quiet) {
    for (const b of badges) {
      if (!before.has(b.id) && b.earned(progressOf(next))) {
        eventListeners.forEach((l) => l({ type: "badge", id: b.id, name: b.name, body: b.body }));
      }
    }
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    cache = null;
    cb();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function useDiscovery() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Records a find. Unknown ids and repeats are ignored. */
export function discover(kind: DiscoveryKind, id: string) {
  const s = read();
  if (!known[kind].has(id) || s[kind].includes(id)) return;
  write({ ...s, [kind]: [...s[kind], id] });
}

export function markFlag(flag: "explored") {
  const s = read();
  if (!s[flag]) write({ ...s, [flag]: true });
}

export function setQuiet(quiet: boolean) {
  write({ ...read(), quiet });
}

export function resetDiscovery() {
  write({ ...EMPTY, quiet: read().quiet });
}

export function onDiscoveryEvent(cb: (e: DiscoveryEvent) => void) {
  eventListeners.add(cb);
  return () => {
    eventListeners.delete(cb);
  };
}

export function progressOf(s: DiscoveryState): DiscoveryProgress {
  return { services: s.service.length, branches: s.branch.length, stages: s.stage.length, facts: s.fact.length, explored: s.explored };
}

/** 0–1 share of everything there is to find. */
export function completion(s: DiscoveryState) {
  return (s.service.length + s.branch.length + s.stage.length + s.fact.length + (s.explored ? 1 : 0)) / TOTAL;
}

export function earnedIds(s: DiscoveryState) {
  const p = progressOf(s);
  return new Set(badges.filter((b) => b.earned(p)).map((b) => b.id));
}
