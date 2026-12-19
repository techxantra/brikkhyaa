import { HeroStage } from "@/components/home/HeroStage";
import { FadeIn, Reveal } from "@/components/motion/Reveal";
import Link from "next/link";
import { home } from "@/content/home";
import { industries } from "@/content/industries";

/** The whole home page: one screen. */
export function Hero() {
  const { hero, stats } = home;
  return (
    <HeroStage>
      <div className="shell relative flex flex-1 flex-col justify-center pt-28 pb-10 md:pb-24">
        <FadeIn>
          <p className="eyebrow mb-7 flex items-center gap-3 text-forest">
            <span aria-hidden className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-leaf opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-leaf" />
            </span>
            {hero.eyebrow}
          </p>
        </FadeIn>

        <Reveal as="h1" trigger="load" delay={0.1} className="hero-title max-w-[13ch]">
          {hero.lines.join(" ")} <span className="accent">{hero.accent}</span>
        </Reveal>

        <div className="mt-8 md:mt-10 short:mt-6">
          <FadeIn delay={0.45}>
            <p className="max-w-md text-base leading-relaxed text-muted md:text-lg">{hero.intro}</p>
            <Industries className="mt-4 max-w-md sm:hidden" />
          </FadeIn>
        </div>

        <FadeIn delay={0.8} className="mt-10 hidden flex-wrap items-baseline justify-between gap-x-10 gap-y-3 border-t border-line pt-5 sm:flex md:mt-12 short:hidden">
          <dl className="flex gap-10">
            {stats.map((s) => (
              <div key={s.label} className="flex items-baseline gap-2.5">
                <dt className="order-2 text-sm text-muted">{s.label}</dt>
                <dd className="order-1 font-serif text-3xl text-forest">{s.value}</dd>
              </div>
            ))}
          </dl>
          <Industries className="max-w-md lg:text-right" />
        </FadeIn>
      </div>
    </HeroStage>
  );
}

function Industries({ className }: { className?: string }) {
  const { hero } = home;
  return (
    <p className={`text-sm leading-relaxed text-muted ${className ?? ""}`}>
      <span className="eyebrow mr-2 !text-[0.66rem] text-forest">{hero.industriesLabel}</span>
      {industries.map((ind, i) => (
        <span key={ind.id}>
          {i > 0 && <span aria-hidden> · </span>}
          <Link href={`/industries#${ind.id}`} className="underline-offset-4 transition-colors hover:text-forest hover:underline">
            {ind.name}
          </Link>
        </span>
      ))}
    </p>
  );
}
