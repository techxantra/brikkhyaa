"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { capabilities } from "@/content/ecosystem";
import { home } from "@/content/home";
import { cn } from "@/lib/cn";
import { LivingRings } from "./LivingRings";
import { GAME_SECONDS, type GameHud, type GameResult, type RingEngine } from "./ring-engine";

const BEST_KEY = "brikkhyaa-grow-best";
const ease = [0.16, 1, 0.3, 1] as const;
type Phase = "idle" | "play" | "over";
type Result = GameResult & { best: number; isBest: boolean };

function saveBest(score: number) {
  try {
    const prev = Number(localStorage.getItem(BEST_KEY) ?? 0) || 0;
    if (score > prev) localStorage.setItem(BEST_KEY, String(score));
    return { best: Math.max(prev, score), isBest: score > prev && score > 0 };
  } catch {
    return { best: score, isBest: false };
  }
}

/**
 * The home screen: the living rings, the page content on top, and the
 * "Grow the tree" game. The game only appears when motion is on.
 */
export function HeroStage({ children }: { children: ReactNode }) {
  const g = home.game;
  const fieldRef = useRef<HTMLDivElement>(null);
  const [engine, setEngine] = useState<RingEngine | null>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [hud, setHud] = useState<GameHud | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [played, setPlayed] = useState(false);

  const onReady = useCallback((e: RingEngine | null) => {
    setEngine(e);
    if (!e) {
      setPhase("idle");
      setHud(null);
      setResult(null);
    }
  }, []);

  const events = useMemo(
    () => ({
      hud: (h: GameHud) => setHud(h),
      end: (r: GameResult) => {
        setResult({ ...r, ...saveBest(r.score) });
        setPhase("over");
      },
    }),
    [],
  );

  const start = useCallback(() => {
    if (!engine || !fieldRef.current) return;
    window.scrollTo({ top: 0, behavior: "instant" });
    setResult(null);
    setPlayed(true);
    setPhase("play");
    engine.startGame(fieldRef.current, g.labels, { light: g.light, sun: g.sun, squash: g.squash, bite: g.bite });
  }, [engine, g]);

  const quit = useCallback(() => {
    engine?.quitGame();
    setPhase("idle");
    setHud(null);
    setResult(null);
  }, [engine]);

  // While playing: hold the page still and let Escape quit.
  useEffect(() => {
    if (phase === "idle") return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && quit();
    window.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [phase, quit]);

  const gaming = phase !== "idle";
  const rank = result ? g.ranks.reduce((acc, [min, title]) => (result.rings >= min ? title : acc), g.ranks[0][1]) : "";
  const countdown = phase === "play" ? hud?.countdown ?? null : null;

  return (
    <section data-game={phase} className={cn("relative flex min-h-[100dvh] flex-col overflow-hidden", gaming && "touch-none select-none")}>
      <LivingRings
        onReady={onReady}
        events={events}
        className="pointer-events-none absolute top-[2%] right-[-60%] w-[160%] text-forest sm:right-[-32%] sm:w-[110%] lg:top-[-8%] lg:right-[-10%] lg:w-[min(68%,62rem)]"
      />
      {/* Soft fade so the headline always reads over the rings */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#fff_0%,rgb(255_255_255/0.88)_40%,transparent_78%)] transition-opacity duration-700",
          gaming && "opacity-50",
        )}
      />

      <div
        inert={gaming}
        className={cn("relative flex flex-1 flex-col transition-opacity duration-700", gaming && "opacity-[0.12] lg:opacity-20")}
      >
        {children}
      </div>

      {/* The playing field: light and bugs appear inside this box. */}
      <div
        ref={fieldRef}
        className={cn(
          "pointer-events-none fixed inset-x-4 top-36 bottom-36 z-20 lg:top-40 lg:right-[3%] lg:bottom-24 lg:left-[42%]",
          gaming ? "cursor-crosshair" : "invisible",
        )}
      >
        <div className="absolute inset-0 grid place-items-center">
          <AnimatePresence>
            {countdown !== null && (
              <motion.p
                key={countdown}
                aria-hidden
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.35 }}
                transition={{ duration: 0.35, ease }}
                className="col-start-1 row-start-1 font-serif text-[clamp(4.5rem,11vw,9rem)] leading-none text-forest"
              >
                {g.countdown[countdown]}
              </motion.p>
            )}
          </AnimatePresence>

          <AnimatePresence>
            {phase === "over" && result && (
              <motion.div
                data-game-ui
                role="dialog"
                aria-labelledby="grow-result"
                initial={{ opacity: 0, y: 28, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12 }}
                transition={{ duration: 0.6, ease, delay: 0.5 }}
                className="pointer-events-auto col-start-1 row-start-1 w-[min(25rem,100%)] cursor-auto rounded-[1.75rem] border border-line bg-paper/95 p-6 shadow-[0_40px_80px_-40px_rgb(11_31_23/0.45)] backdrop-blur-md md:p-7"
              >
                <div className="flex items-start justify-between gap-4">
                  <p className="eyebrow flex items-center gap-2.5 text-forest">
                    <span aria-hidden className="size-1.5 rounded-full bg-leaf" />
                    {rank}
                  </p>
                  <button
                    type="button"
                    onClick={quit}
                    aria-label={g.close}
                    className="-mt-1.5 -mr-1.5 grid size-8 place-items-center rounded-full text-muted transition-colors hover:bg-paper-2 hover:text-ink"
                  >
                    <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                      <path d="M3 3l10 10M13 3L3 13" />
                    </svg>
                  </button>
                </div>
                <h2 id="grow-result" className="mt-3 font-serif text-[2.4rem] leading-[1.02] text-ink">
                  {g.resultTitle(result.rings)}
                </h2>
                <dl className="mt-5 grid grid-cols-3 gap-3 border-y border-line py-4">
                  {[
                    [g.score, result.score],
                    [g.caught, result.caught],
                    [g.squashed, result.squashed],
                  ].map(([label, value]) => (
                    <div key={label} className="flex flex-col">
                      <dd className="order-1 font-serif text-3xl text-forest tabular-nums">{value}</dd>
                      <dt className="order-2 text-xs text-muted">{label}</dt>
                    </div>
                  ))}
                </dl>
                <div className="mt-4">
                  <p className="text-sm font-medium text-ink">
                    {result.connected.length ? g.connectedTitle(result.connected.length, g.labels.length) : g.connectedNone}
                  </p>
                  {result.connected.length > 0 && (
                    <ul className="mt-2 flex flex-wrap gap-1.5">
                      {capabilities
                        .filter((c) => result.connected.includes(c.label))
                        .map((c) => (
                          <li key={c.id}>
                            <Link
                              href={`/services?branch=${c.id}`}
                              title={c.blurb}
                              className="inline-flex items-center gap-1.5 rounded-full border border-forest/30 bg-paper-2 px-3 py-1 text-xs font-medium text-forest transition-colors hover:border-forest hover:bg-forest hover:text-paper"
                            >
                              <span aria-hidden className="size-1.5 rounded-full bg-accent" />
                              {c.label}
                            </Link>
                          </li>
                        ))}
                    </ul>
                  )}
                </div>
                <p className="mt-3 text-sm text-muted" aria-live="polite">
                  {result.isBest ? (
                    <span className="font-medium text-accent">{g.newBest}</span>
                  ) : (
                    <>
                      {g.best}: <span className="text-ink tabular-nums">{result.best}</span>
                    </>
                  )}
                </p>
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <Link
                    href={g.real.href}
                    className="rounded-full bg-forest px-5 py-3 text-sm font-medium text-paper transition-colors hover:bg-accent"
                  >
                    {g.real.label}
                  </Link>
                  <Link
                    href={g.explore.href}
                    className="group inline-flex items-center gap-2 rounded-full border border-ink/20 px-5 py-3 text-sm font-medium transition-colors hover:border-ink"
                  >
                    {g.explore.label}
                    <span aria-hidden className="transition-transform group-hover:translate-x-0.5">→</span>
                  </Link>
                </div>
                <button type="button" onClick={start} className="mt-3 text-sm text-muted underline-offset-4 hover:text-ink hover:underline">
                  {g.again}
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Top right: the Play button, or the scoreboard while playing. */}
      {engine && (
        <div data-game-ui className="pointer-events-none absolute inset-x-0 top-24 z-30 md:top-28">
          <div className="shell flex justify-end">
            <AnimatePresence mode="wait" initial={!played}>
              {phase === "idle" ? (
                <motion.button
                  key="play"
                  type="button"
                  onClick={start}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0, transition: { delay: played ? 0 : 2.2, duration: 0.6, ease } }}
                  exit={{ opacity: 0, y: -8, transition: { duration: 0.25 } }}
                  className="group pointer-events-auto flex items-center gap-3 rounded-full border border-line bg-paper/85 py-1.5 pr-5 pl-1.5 text-left shadow-[0_14px_34px_-20px_rgb(11_31_23/0.4)] backdrop-blur transition-colors hover:border-forest/40"
                >
                  <span className="relative grid size-9 shrink-0 place-items-center rounded-full bg-forest text-paper transition-colors duration-300 group-hover:bg-accent">
                    <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-leaf opacity-30" />
                    <svg viewBox="0 0 16 16" className="relative ml-0.5 size-3.5" fill="currentColor" aria-hidden>
                      <path d="M4 2.5v11l9-5.5z" />
                    </svg>
                  </span>
                  <span className="flex flex-col leading-tight">
                    <span className="text-sm font-medium text-ink">{g.play}</span>
                    <span className="text-xs text-muted">{g.playHint}</span>
                  </span>
                </motion.button>
              ) : (
                <motion.div
                  key="hud"
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease }}
                  className="pointer-events-auto flex flex-col items-end"
                >
                  <div className="flex items-center rounded-full border border-line bg-paper/90 py-1.5 pr-1.5 pl-3 shadow-[0_14px_34px_-20px_rgb(11_31_23/0.4)] backdrop-blur md:pl-4">
                    <HudStat label={g.time} value={(hud?.time ?? GAME_SECONDS).toFixed(1)} />
                    <HudStat label={g.rings} value={hud?.rings ?? 3} />
                    <HudStat label={g.score} value={hud?.score ?? 0} />
                    <AnimatePresence>
                      {(hud?.mult ?? 1) > 1 && (
                        <motion.span
                          key={hud?.mult}
                          initial={{ scale: 0.4, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0.4, opacity: 0 }}
                          className="mr-1 rounded-full bg-accent px-2 py-1 text-xs font-medium text-paper tabular-nums"
                        >
                          ×{hud?.mult}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    <button
                      type="button"
                      onClick={quit}
                      className="ml-1 rounded-full bg-ink px-4 py-2.5 text-xs font-medium text-paper transition-colors hover:bg-forest"
                    >
                      {g.quit}
                    </button>
                  </div>
                  <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-line" aria-hidden>
                    <div
                      className="h-full rounded-full bg-forest transition-[width] duration-100 ease-linear"
                      style={{ width: `${((hud?.time ?? GAME_SECONDS) / GAME_SECONDS) * 100}%` }}
                    />
                  </div>
                  <AnimatePresence>
                    {countdown !== null && (
                      <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="mt-3 max-w-xs rounded-2xl bg-paper/85 px-3 py-2 text-right text-sm text-muted backdrop-blur"
                      >
                        {g.howTo}
                      </motion.p>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </section>
  );
}

function HudStat({ label, value }: { label: string; value: string | number }) {
  return (
    <span className="flex items-baseline gap-1.5 px-2 md:px-3">
      <span className="eyebrow text-[0.58rem] text-muted">{label}</span>
      <span className="min-w-[2ch] font-serif text-xl text-ink tabular-nums md:text-2xl">{value}</span>
    </span>
  );
}
