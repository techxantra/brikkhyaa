import Image from "next/image";
import { BrikkhyaaTree } from "@/components/brand/BrikkhyaaTree";
import { Screen } from "@/components/layout/Screen";
import { FadeIn } from "@/components/motion/Reveal";
import { ScreenTitle } from "@/components/ui/ScreenTitle";
import { about } from "@/content/about";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: about.metaTitle,
  description: about.metaDescription,
  path: "/about",
});

export default function AboutPage() {
  const { process } = about;
  return (
    <Screen label={about.metaTitle}>
      <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <ScreenTitle eyebrow={about.eyebrow} title={about.title} accent={about.titleAccent} trail={[{ name: "About", path: "/about" }]} size="md" />
          <FadeIn delay={0.3}>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted md:text-lg">{about.story}</p>
          </FadeIn>
        </div>
        <FadeIn delay={0.2} className="relative lg:col-span-4 lg:col-start-9">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-paper-2 lg:aspect-auto lg:h-[min(34vh,20rem)] short:lg:h-[28vh]">
            <Image src={about.image.src} alt={about.image.alt} fill sizes="(min-width: 1024px) 30vw, 100vw" className="object-cover" priority />
          </div>
          <div className="absolute -bottom-4 left-5 rounded-xl bg-forest px-4 py-3 text-paper shadow-lg">
            <p className="font-serif text-xl leading-none">{about.imageBadge.top}</p>
            <p className="mt-1 text-[0.65rem] tracking-[0.14em] uppercase opacity-80">{about.imageBadge.bottom}</p>
          </div>
        </FadeIn>
      </div>

      {/* The roots: how we work */}
      <div className="mt-12 flex flex-1 flex-col justify-end lg:mt-6">
        <p className="eyebrow mb-2 flex items-center gap-3 text-forest">
          <span aria-hidden className="size-1.5 rounded-full bg-leaf" />
          {process.eyebrow}
        </p>
        <BrikkhyaaTree variant="roots" rootCount={process.steps.length} className="hidden h-auto max-h-[24vh] w-full md:block short:max-h-[17vh]" />
        <FadeIn as="ol" delay={1.2} stagger={0.1} className="grid gap-6 sm:grid-cols-2 md:grid-cols-4 md:gap-4 md:text-center">
          {process.steps.map((s, i) => (
            <li key={s.name} className="md:px-2">
              <p className="eyebrow text-muted">Step {String(i + 1).padStart(2, "0")}</p>
              <h2 className="mt-1 font-serif text-2xl tracking-tight md:text-3xl">{s.name}</h2>
              <p className="mx-auto mt-1.5 max-w-[16rem] text-sm leading-relaxed text-muted short:mt-0.5 short:text-xs">{s.body}</p>
            </li>
          ))}
        </FadeIn>
      </div>
    </Screen>
  );
}
