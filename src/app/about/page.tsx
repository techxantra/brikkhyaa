import Image from "next/image";
import Link from "next/link";
import { RootExplorer } from "@/components/about/RootExplorer";
import { HiddenSeed } from "@/components/discovery/HiddenSeed";
import { FadeIn } from "@/components/motion/Reveal";
import { CtaBand } from "@/components/sections/CtaBand";
import { ScreenTitle } from "@/components/ui/ScreenTitle";
import { about } from "@/content/about";
import { capabilities } from "@/content/ecosystem";
import { industries } from "@/content/industries";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: about.metaTitle,
  description: about.metaDescription,
  path: "/about",
});

/**
 * About: the story above ground (white), and the roots below it: an
 * underground scene where visitors follow each of the four stages.
 */
export default function AboutPage() {
  return (
    <section aria-label={about.metaTitle} className="relative flex min-h-[100dvh] flex-col">
      {/* Above ground */}
      <div className="shell grid gap-8 pt-24 md:pt-28 lg:grid-cols-12 lg:items-end short:pt-24">
        <div className="lg:col-span-7">
          <ScreenTitle eyebrow={about.eyebrow} title={about.title} accent={about.titleAccent} trail={[{ name: "About", path: "/about" }]} size="md" />
          <FadeIn delay={0.25}>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted md:text-lg short:mt-3 short:text-base">
              {about.story}
              <span className="relative ml-1 inline-block h-4 w-6 align-middle">
                <HiddenSeed id="name" className="top-2 left-3" />
              </span>
            </p>
          </FadeIn>
          <FadeIn as="ul" delay={0.4} stagger={0.06} className="mt-6 grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-4 short:mt-4">
            {about.values.map((v) => (
              <li key={v.name} className="border-t border-line pt-2.5">
                <h2 className="text-sm font-medium">{v.name}</h2>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">{v.body}</p>
              </li>
            ))}
          </FadeIn>
        </div>
        <FadeIn delay={0.2} className="lg:col-span-4 lg:col-start-9">
          <div className="relative">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-paper-2">
              <Image src={about.image.src} alt={about.image.alt} fill sizes="(min-width: 1024px) 30vw, 100vw" className="object-cover" priority />
            </div>
            <div className="absolute -bottom-4 left-5 rounded-xl bg-forest px-4 py-3 text-paper shadow-lg">
              <p className="font-serif text-xl leading-none">{about.imageBadge.top}</p>
              <p className="mt-1 text-[0.65rem] tracking-[0.14em] uppercase opacity-80">{about.imageBadge.bottom}</p>
            </div>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-1.5 short:mt-6">
            <span className="eyebrow mr-1 text-muted">{about.expertiseLabel}</span>
            {capabilities.map((c) => (
              <Link
                key={c.id}
                href={`/services?branch=${c.id}`}
                className="rounded-full border border-line px-2.5 py-1 text-xs transition-colors hover:border-forest hover:text-forest"
              >
                {c.label}
              </Link>
            ))}
          </div>
        </FadeIn>
      </div>

      {/* Below ground */}
      <div className="relative isolate mt-16 flex flex-col bg-paper pb-10">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(rgb(11_31_23/0.06)_1px,transparent_1px)] [background-size:22px_22px]" />
        <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-forest/40 to-transparent" />
        <div className="shell flex flex-col pt-10">
          <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="eyebrow flex items-center gap-3 text-forest">
              <span aria-hidden className="size-1.5 rounded-full bg-leaf" />
              {about.roots.eyebrow}
            </span>
            <span className="text-sm text-muted">{about.roots.intro}</span>
          </p>
          <div className="flex flex-col justify-center py-6">
            <RootExplorer />
          </div>
        </div>
      </div>

      <div className="shell pb-24">
        <section className="mt-16 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-serif text-4xl leading-none md:text-5xl">{about.sectorsTitle}</h2>
            <p className="mt-4 max-w-md text-muted">{about.sectorsIntro}</p>
            <Link href="/industries" className="mt-5 inline-block text-sm font-medium text-forest underline-offset-4 hover:underline">
              {about.sectorsLink} →
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:col-span-7">
            {industries.map((ind) => (
              <li key={ind.id}>
                <Link
                  href={`/industries#${ind.id}`}
                  className="flex h-full items-end rounded-2xl border border-line p-4 font-serif text-xl leading-tight transition-colors hover:border-forest hover:text-forest"
                >
                  {ind.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
        <CtaBand />
      </div>
    </section>
  );
}
