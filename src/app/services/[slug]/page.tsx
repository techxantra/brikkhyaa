import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HiddenSeed } from "@/components/discovery/HiddenSeed";
import { CtaBand } from "@/components/sections/CtaBand";
import { HowWeDeliver } from "@/components/services/HowWeDeliver";
import { MarkDiscovered } from "@/components/discovery/MarkDiscovered";
import { Screen } from "@/components/layout/Screen";
import { FadeIn } from "@/components/motion/Reveal";
import { BriefingTree } from "@/components/services/BriefingTree";
import { ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { ScreenTitle } from "@/components/ui/ScreenTitle";
import { getCapability } from "@/content/ecosystem";
import { industries } from "@/content/industries";
import { getService, services, servicesOn, servicesPage } from "@/content/services";
import { serviceLd } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return pageMetadata({ title: service.title, description: service.short, path: `/services/${service.slug}` });
}

function SectionLabel({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <h2 className="eyebrow mb-3 flex items-center gap-2.5 text-muted short:mb-2">
      <span className="font-mono text-[0.68rem] text-accent">{n}</span>
      {children}
    </h2>
  );
}

/** One service, presented as a briefing: overview, capabilities, outcomes, deliverables. */
export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const i = services.findIndex((s) => s.slug === service.slug);
  const prev = services[(i - 1 + services.length) % services.length];
  const next = services[(i + 1) % services.length];
  const contactHref = `/contact?type=${service.enquiry}&service=${service.slug}`;
  const branch = getCapability(service.capability)!;
  const siblings = servicesOn(service.capability).filter((s) => s.slug !== service.slug);
  const sectors = industries.filter((ind) => ind.services.includes(service.slug));

  return (
    <Screen label={service.title} className="md:pb-16">
      <JsonLd data={serviceLd(service)} />
      <MarkDiscovered kind="service" id={service.slug} />

      <nav aria-label="Breadcrumb" className="eyebrow mb-4 flex flex-wrap items-center gap-2 text-muted short:mb-3">
        <Link href="/services" className="hover:text-ink">
          {servicesPage.allServices}
        </Link>
        <span aria-hidden>/</span>
        <Link href={`/services?branch=${branch.id}`} className="hover:text-ink">
          {branch.label}
        </Link>
        <span aria-hidden>/</span>
        <span aria-current="page" className="text-ink">
          {servicesPage.serviceLabel(service.number)}
        </span>
      </nav>

      <div className="grid flex-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-8">
        {/* 01 · Overview */}
        <div className="lg:col-span-5">
          <ScreenTitle
            eyebrow={`${servicesPage.serviceLabel(service.number)} · ${branch.label}`}
            title={service.title}
            trail={[
              { name: "Services", path: "/services" },
              { name: service.title, path: `/services/${service.slug}` },
            ]}
            size="md"
          />
          <FadeIn delay={0.25} className="mt-7 short:mt-4">
            <SectionLabel n="01">{servicesPage.overviewLabel}</SectionLabel>
            <p className="max-w-xl text-lg leading-relaxed text-muted short:text-base">{service.intro}</p>
          </FadeIn>
          <FadeIn delay={0.4} className="mt-7 flex flex-wrap items-center gap-3 short:mt-5">
            <ButtonLink href={contactHref} variant="accent">
              {servicesPage.detailCta}
            </ButtonLink>
            <Link href="/services" className="text-sm font-medium text-forest underline-offset-4 hover:underline">
              {servicesPage.backToServices}
            </Link>
          </FadeIn>
        </div>

        {/* The dossier */}
        <FadeIn
          delay={0.3}
          className="relative overflow-hidden rounded-[1.75rem] border border-line bg-paper lg:col-span-7"
        >
          <div className="flex items-center justify-between border-b border-line px-6 py-3 font-mono text-[0.68rem] tracking-[0.14em] text-muted uppercase">
            <span>
              Service {service.number}/{String(services.length).padStart(2, "0")}
            </span>
            <span className="flex items-center gap-2">
              <span aria-hidden className="size-1.5 rounded-full bg-accent" />
              {branch.label} branch
            </span>
          </div>
          <div className="grid gap-x-8 gap-y-6 p-6 md:grid-cols-2 md:p-7 short:gap-y-4 short:p-5">
            {/* 02 · Capabilities: where the service grows */}
            <div className="md:col-span-2 md:grid md:grid-cols-[1.25fr_1fr] md:items-center md:gap-6">
              <BriefingTree slug={service.slug} capability={service.capability} className="max-w-[23rem] short:max-w-[17rem]" />
              <div className="mt-4 md:mt-0">
                <SectionLabel n="02">{servicesPage.capabilitiesLabel}</SectionLabel>
                <p className="font-serif text-2xl leading-tight">{branch.label}</p>
                <p className="mt-1 text-sm text-muted">{branch.blurb}</p>
                {siblings.length > 0 && (
                  <p className="mt-2 text-sm">
                    <span className="text-muted">{servicesPage.sameBranch}: </span>
                    {siblings.map((s, k) => (
                      <span key={s.slug}>
                        {k > 0 && ", "}
                        <Link href={`/services/${s.slug}`} className="text-forest underline-offset-4 hover:underline">
                          {s.title}
                        </Link>
                      </span>
                    ))}
                  </p>
                )}
              </div>
            </div>

            {/* 03 · Outcomes */}
            <div>
              <SectionLabel n="03">{servicesPage.outcomesLabel}</SectionLabel>
              <ul className="space-y-2 short:space-y-1.5 short:text-sm">
                {service.outcomes.map((o) => (
                  <li key={o} className="flex gap-3 leading-snug">
                    <span aria-hidden className="mt-1.5 size-2.5 short:mt-1 shrink-0 rounded-full bg-accent shadow-[0_0_0_4px_rgb(20_184_166/0.15)]" />
                    {o}
                  </li>
                ))}
              </ul>
            </div>

            {/* 04 · Deliverables */}
            <div>
              <SectionLabel n="04">{servicesPage.deliverablesLabel}</SectionLabel>
              <ul className="space-y-1.5 text-sm leading-snug short:space-y-1">
                {service.deliverables.map((d) => (
                  <li key={d} className="flex gap-2.5">
                    <svg viewBox="0 0 16 16" className="mt-0.5 size-3.5 shrink-0 text-forest" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                      <path d="M3 8.5l3 3 7-7" />
                    </svg>
                    {d}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </FadeIn>
      </div>

      {/* Who it is for: sectors that use this service */}
      {sectors.length > 0 && (
        <section className="mt-20">
          <h2 className="font-serif text-4xl leading-none md:text-5xl">{servicesPage.whoFor}</h2>
          <FadeIn as="ul" stagger={0.05} className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {sectors.map((ind) => (
              <li key={ind.id}>
                <Link href={`/industries#${ind.id}`} className="group flex h-full flex-col rounded-[1.5rem] border border-line p-6 transition-colors hover:border-forest">
                  <span className="font-serif text-2xl leading-none transition-colors group-hover:text-forest">{ind.name}</span>
                  <span className="mt-3 text-sm leading-relaxed text-muted">{ind.line}</span>
                  <span className="mt-auto pt-4 text-sm font-medium text-forest">{servicesPage.seeSector} →</span>
                </Link>
              </li>
            ))}
          </FadeIn>
        </section>
      )}

      <HowWeDeliver
        title={servicesPage.routeLabel}
        aside={
          <span className="relative ml-2 inline-block h-4 w-6">
            <HiddenSeed id="logo" className="top-2 left-3" placement="top" />
          </span>
        }
      />

      <nav aria-label="More services" className="mt-20 grid gap-4 sm:grid-cols-2">
        <Link href={`/services/${prev.slug}`} className="group rounded-[1.5rem] border border-line p-6 transition-colors hover:border-forest">
          <span className="eyebrow text-muted">← {servicesPage.prev}</span>
          <span className="mt-3 block font-serif text-2xl leading-tight transition-colors group-hover:text-forest">{prev.title}</span>
          <span className="mt-2 block text-sm text-muted">{prev.short}</span>
        </Link>
        <Link href={`/services/${next.slug}`} className="group rounded-[1.5rem] border border-line p-6 text-right transition-colors hover:border-forest">
          <span className="eyebrow text-muted">{servicesPage.next} →</span>
          <span className="mt-3 block font-serif text-2xl leading-tight transition-colors group-hover:text-forest">{next.title}</span>
          <span className="mt-2 block text-sm text-muted">{next.short}</span>
        </Link>
      </nav>

      <CtaBand />
    </Screen>
  );
}
