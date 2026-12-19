import Link from "next/link";
import { FadeIn } from "@/components/motion/Reveal";
import { CtaBand } from "@/components/sections/CtaBand";
import { CanopyExplorer } from "@/components/services/CanopyExplorer";
import { JsonLd } from "@/components/ui/JsonLd";
import { ScreenTitle } from "@/components/ui/ScreenTitle";
import { capabilities } from "@/content/ecosystem";
import { industries } from "@/content/industries";
import { services, servicesOn, servicesPage } from "@/content/services";
import { serviceListLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: servicesPage.metaTitle,
  description: servicesPage.metaDescription,
  path: "/services",
});

export default function ServicesPage() {
  return (
    <section aria-label={servicesPage.metaTitle} className="relative isolate overflow-hidden">
      <JsonLd data={serviceListLd(services)} />
      <div className="shell relative flex flex-col pt-24 pb-24 md:pt-28">
        <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
          <ScreenTitle
            eyebrow={servicesPage.eyebrow}
            title={servicesPage.title}
            accent={servicesPage.titleAccent}
            trail={[{ name: "Services", path: "/services" }]}
            size="md"
            className="lg:col-span-7"
          />
          <p className="max-w-md text-muted lg:col-span-5 lg:justify-self-end short:text-sm">{servicesPage.intro}</p>
        </div>
        <div className="mt-6 flex flex-1 flex-col short:mt-4">
          <CanopyExplorer />
        </div>

        {/* The full catalogue, branch by branch */}
        <section className="mt-24">
          <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
            <h2 className="font-serif text-4xl leading-none md:text-5xl lg:col-span-7">{servicesPage.catalogueTitle}</h2>
            <p className="max-w-md text-muted lg:col-span-5 lg:justify-self-end">{servicesPage.catalogueIntro}</p>
          </div>
          <FadeIn as="div" stagger={0.06} className="mt-10 grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((c) => (
              <section key={c.id} aria-labelledby={`cat-${c.id}`} className="border-t border-ink/15 pt-5">
                <h3 id={`cat-${c.id}`} className="flex items-baseline justify-between gap-4">
                  <Link href={`/services?branch=${c.id}`} className="font-serif text-3xl leading-none hover:text-forest">
                    {c.label}
                  </Link>
                  <span className="font-mono text-xs text-muted">{servicesOn(c.id).length}</span>
                </h3>
                <p className="mt-2 text-sm text-muted">{c.blurb}</p>
                <ul className="mt-5 space-y-4">
                  {servicesOn(c.id).map((s) => (
                    <li key={s.slug}>
                      <Link href={`/services/${s.slug}`} className="group block">
                        <span className="flex items-baseline gap-3">
                          <span className="font-mono text-[0.68rem] text-accent">{s.number}</span>
                          <span className="font-medium transition-colors group-hover:text-forest">{s.title}</span>
                        </span>
                        <span className="mt-1 block pl-7 text-sm leading-relaxed text-muted">{s.short}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </FadeIn>
        </section>

        {/* Sectors */}
        <section className="mt-24 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-serif text-4xl leading-none md:text-5xl">{servicesPage.sectorsTitle}</h2>
            <p className="mt-4 max-w-md text-muted">{servicesPage.sectorsIntro}</p>
            <Link href="/industries" className="mt-5 inline-block text-sm font-medium text-forest underline-offset-4 hover:underline">
              {servicesPage.sectorsLink} →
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
