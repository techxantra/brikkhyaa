import { GrowthRings } from "@/components/brand/GrowthRings";
import { FadeIn, Reveal } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { home } from "@/content/home";

/** The whole home page: one screen. */
export function Hero() {
  const { hero, stats } = home;
  return (
    <section className="relative flex min-h-[100dvh] flex-col overflow-hidden">
      <GrowthRings className="pointer-events-none absolute top-[2%] right-[-60%] w-[160%] text-forest sm:right-[-32%] sm:w-[110%] lg:top-[-8%] lg:right-[-10%] lg:w-[min(68%,62rem)]" />
      {/* Soft fade so the headline always reads over the rings */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,#fff_0%,rgb(255_255_255/0.88)_40%,transparent_78%)]" />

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

        <div className="mt-8 grid gap-8 md:mt-10 short:mt-6 lg:grid-cols-12 lg:items-end">
          <FadeIn delay={0.45} className="lg:col-span-5">
            <p className="max-w-md text-base leading-relaxed text-muted md:text-lg">{hero.intro}</p>
          </FadeIn>
          <FadeIn delay={0.6} className="flex flex-wrap gap-3 lg:col-span-7 lg:justify-end">
            <ButtonLink href={hero.primaryCta.href} variant="accent">
              {hero.primaryCta.label}
            </ButtonLink>
            <ButtonLink href={hero.secondaryCta.href} variant="outline">
              {hero.secondaryCta.label}
            </ButtonLink>
          </FadeIn>
        </div>

        <FadeIn as="dl" delay={0.8} stagger={0.08} className="mt-10 hidden gap-10 border-t border-line pt-5 sm:flex md:mt-12 short:hidden">
          {stats.map((s) => (
            <div key={s.label} className="flex items-baseline gap-2.5">
              <dt className="order-2 text-sm text-muted">{s.label}</dt>
              <dd className="order-1 font-serif text-3xl text-forest">{s.value}</dd>
            </div>
          ))}
        </FadeIn>
      </div>
    </section>
  );
}
