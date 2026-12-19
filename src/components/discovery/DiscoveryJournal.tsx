"use client";

import { useRef, useState } from "react";
import { LogoMark } from "@/components/brand/Logo";
import { badges, discoveryCopy as t, facts } from "@/content/ecosystem";
import { cn } from "@/lib/cn";
import { completion, earnedIds, resetDiscovery, setQuiet, totals, useDiscovery } from "@/lib/discovery";

export function ProgressRing({ value, className }: { value: number; className?: string }) {
  const r = 9;
  const len = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <circle cx="12" cy="12" r={r} fill="none" stroke="currentColor" strokeOpacity={0.2} strokeWidth={2.2} />
      <circle
        cx="12"
        cy="12"
        r={r}
        fill="none"
        stroke="var(--color-accent-soft)"
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeDasharray={`${(len * value).toFixed(2)} ${len.toFixed(2)}`}
        transform="rotate(-90 12 12)"
        className="transition-[stroke-dasharray] duration-700"
      />
      <circle cx="12" cy="12" r={2.6} fill="var(--color-accent-soft)" />
    </svg>
  );
}

/**
 * Header button showing how much of the ecosystem has been explored. Opens
 * the field journal: progress, marks earned, hidden facts found.
 */
export function DiscoveryChip({ className }: { className?: string }) {
  const s = useDiscovery();
  const dialog = useRef<HTMLDialogElement>(null);
  const [confirming, setConfirming] = useState(false);
  const pct = Math.round(completion(s) * 100);
  const earned = earnedIds(s);

  const open = () => {
    setConfirming(false);
    dialog.current?.showModal();
  };
  const close = () => dialog.current?.close();

  const rows = [
    [t.services, s.service.length, totals.service],
    [t.branches, s.branch.length, totals.branch],
    [t.stages, s.stage.length, totals.stage],
    [t.facts, s.fact.length, totals.fact],
  ] as const;

  return (
    <>
      <button
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        className={cn(
          "group inline-flex items-center gap-2 rounded-full border border-line py-1.5 pr-3 pl-1.5 text-xs font-medium transition-colors hover:border-forest/50",
          className,
        )}
      >
        <ProgressRing value={completion(s)} className="size-6" />
        <span className="hidden lg:inline">{t.chip}</span>
        <span className="tabular-nums opacity-70">
          <span className="sr-only lg:hidden">{t.chip} </span>
          {pct}%
        </span>
      </button>

      <dialog
        ref={dialog}
        aria-labelledby="journal-title"
        onClick={(e) => e.target === dialog.current && close()}
        className="m-auto w-[min(40rem,calc(100%-2rem))] max-h-[min(44rem,calc(100dvh-2rem))] overflow-y-auto rounded-[1.75rem] bg-paper p-0 text-ink shadow-[0_40px_120px_-30px_rgb(11_31_23/0.6)] backdrop:bg-ink/55 backdrop:backdrop-blur-sm"
      >
        <div className="p-6 md:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <LogoMark className="size-9 text-forest" />
              <div>
                <h2 id="journal-title" className="font-serif text-3xl leading-none">
                  {t.journalTitle}
                </h2>
                <p className="mt-1.5 text-sm text-muted">{t.journalIntro}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={close}
              aria-label={t.close}
              className="-mt-1 -mr-2 grid size-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-paper-2 hover:text-ink"
            >
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                <path d="M3 3l10 10M13 3L3 13" />
              </svg>
            </button>
          </div>

          <div className="mt-7">
            <div className="flex items-baseline justify-between">
              <p className="eyebrow text-forest">{t.progress}</p>
              <p className="font-serif text-3xl text-forest tabular-nums">{pct}%</p>
            </div>
            <div
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-paper-2"
              role="progressbar"
              aria-label={t.progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
            >
              <div className="h-full rounded-full bg-gradient-to-r from-forest to-accent transition-[width] duration-700" style={{ width: `${pct}%` }} />
            </div>
            <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4">
              {rows.map(([label, n, total]) => (
                <div key={label} className="flex flex-col border-t border-line pt-2">
                  <dt className="order-2 text-xs text-muted">{label}</dt>
                  <dd className="order-1 font-serif text-2xl tabular-nums">
                    {n}
                    <span className="text-base text-muted">/{total}</span>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <section className="mt-8" aria-labelledby="journal-marks">
            <h3 id="journal-marks" className="eyebrow text-muted">
              {t.badges} · {earned.size}/{badges.length}
            </h3>
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {badges.map((b) => {
                const on = earned.has(b.id);
                return (
                  <li key={b.id} className={cn("flex items-center gap-3 rounded-2xl border p-3", on ? "border-forest/30 bg-paper-2" : "border-line")}>
                    <span
                      aria-hidden
                      className={cn("grid size-9 shrink-0 place-items-center rounded-full", on ? "bg-forest text-paper" : "border border-dashed border-line text-muted")}
                    >
                      <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6">
                        <circle cx="12" cy="12" r="7.5" />
                        <circle cx="12.8" cy="12.8" r="3.6" />
                        {on && <path d="M13.5 10.5 19 5" />}
                      </svg>
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-medium">
                        {b.name}
                        <span className="sr-only">{on ? ` (${t.unlocked})` : ` (${t.locked})`}</span>
                      </span>
                      <span className="block text-xs text-muted">{b.body}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="mt-8" aria-labelledby="journal-facts">
            <h3 id="journal-facts" className="eyebrow text-muted">
              {t.facts} · {s.fact.length}/{facts.length}
            </h3>
            <ul className="mt-3 space-y-2">
              {facts.map((f) => {
                const on = s.fact.includes(f.id);
                return (
                  <li key={f.id} className="flex gap-3 text-sm">
                    <span aria-hidden className={cn("mt-1.5 size-2 shrink-0 rounded-full", on ? "bg-accent" : "border border-muted/50")} />
                    <span className={on ? "text-ink" : "text-muted"}>{on ? f.text : t.factHidden(f.where)}</span>
                  </li>
                );
              })}
            </ul>
          </section>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5 text-sm">
            <button
              type="button"
              onClick={() => setQuiet(!s.quiet)}
              aria-pressed={s.quiet}
              className="rounded-full border border-line px-4 py-2 transition-colors hover:border-forest/50"
            >
              {s.quiet ? t.quietOff : t.quietOn}
            </button>
            <button
              type="button"
              onClick={() => {
                if (!confirming) return setConfirming(true);
                resetDiscovery();
                setConfirming(false);
              }}
              className={cn("rounded-full px-4 py-2 transition-colors", confirming ? "bg-red-700 text-paper" : "text-muted hover:text-ink")}
            >
              {confirming ? t.resetConfirm : t.reset}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
