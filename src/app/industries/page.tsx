import Link from "next/link";
import { Screen } from "@/components/layout/Screen";
import { FadeIn } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { CtaBand } from "@/components/sections/CtaBand";
import { ScreenTitle } from "@/components/ui/ScreenTitle";
import { industries, industriesPage as t } from "@/content/industries";
import { getService } from "@/content/services";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({ title: t.metaTitle, description: t.metaDescription, path: "/industries" });

export default function IndustriesPage() {
  return (
    <Screen label={t.metaTitle}>
      <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
        <ScreenTitle
          eyebrow={t.eyebrow}
          title={t.title}
          accent={t.titleAccent}
          trail={[{ name: "Industries", path: "/industries" }]}
          size="md"
          className="lg:col-span-7"
        />
        <div className="lg:col-span-5 lg:justify-self-end">
          <p className="max-w-md text-muted">{t.intro}</p>
          <ButtonLink href="/contact" variant="accent" className="mt-5">
            {t.cta}
          </ButtonLink>
        </div>
      </div>

      <FadeIn as="ul" stagger={0.05} className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {industries.map((ind) => (
          <li key={ind.id} id={ind.id} className="flex scroll-mt-28 flex-col rounded-[1.5rem] border border-line bg-paper p-6 transition-colors target:border-forest">
            <h2 className="font-serif text-3xl leading-none">{ind.name}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">{ind.line}</p>
            <h3 className="eyebrow mt-5 mb-2 !text-[0.66rem] text-forest">{t.workLabel}</h3>
            <ul className="space-y-1.5 text-sm">
              {ind.work.map((w) => (
                <li key={w} className="flex gap-2.5">
                  <span aria-hidden className="mt-[0.45rem] size-1.5 shrink-0 rounded-full bg-leaf" />
                  {w}
                </li>
              ))}
            </ul>
            <h3 className="eyebrow mt-5 mb-2 !text-[0.66rem] text-muted">{t.servicesLabel}</h3>
            <ul className="mt-auto flex flex-wrap gap-1.5">
              {ind.services.map((slug) => {
                const s = getService(slug);
                if (!s) return null;
                return (
                  <li key={slug}>
                    <Link href={`/services/${slug}`} className="inline-block rounded-full border border-line px-3 py-1 text-xs transition-colors hover:border-forest hover:text-forest">
                      {s.title}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </li>
        ))}
      </FadeIn>
      <CtaBand />
    </Screen>
  );
}
