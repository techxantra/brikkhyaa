import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Screen } from "@/components/layout/Screen";
import { FadeIn } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { ScreenTitle } from "@/components/ui/ScreenTitle";
import { getService, serviceGroups, services, servicesPage } from "@/content/services";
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

export default async function ServicePage({ params }: Props) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  const i = services.findIndex((s) => s.slug === service.slug);
  const prev = services[(i - 1 + services.length) % services.length];
  const next = services[(i + 1) % services.length];
  const contactHref = `/contact?type=${service.enquiry}&service=${service.slug}`;

  return (
    <Screen label={service.title}>
      <JsonLd data={serviceLd(service)} />

      <nav aria-label="Breadcrumb" className="eyebrow mb-4 flex items-center gap-2 text-muted">
        <Link href="/services" className="hover:text-ink">
          {servicesPage.allServices}
        </Link>
        <span aria-hidden>/</span>
        <span aria-current="page" className="text-ink">
          {service.number}
        </span>
      </nav>

      <div className="grid flex-1 gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-6">
          <ScreenTitle
            eyebrow={serviceGroups[service.group].label}
            title={service.title}
            trail={[
              { name: "Services", path: "/services" },
              { name: service.title, path: `/services/${service.slug}` },
            ]}
            size="md"
          />
          <FadeIn delay={0.3}>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">{service.intro}</p>
          </FadeIn>
          <FadeIn delay={0.45} className="mt-8">
            <ButtonLink href={contactHref} variant="accent">
              {servicesPage.detailCta}
            </ButtonLink>
          </FadeIn>
        </div>

        <FadeIn delay={0.35} className="relative space-y-8 rounded-[1.5rem] border border-line bg-paper-2/70 p-6 backdrop-blur md:p-8 lg:col-span-5 lg:col-start-8">
          <div>
            <h2 className="eyebrow mb-4 text-forest">{servicesPage.outcomesLabel}</h2>
            <ul className="space-y-3">
              {service.outcomes.map((o) => (
                <li key={o} className="flex gap-3 text-lg leading-snug">
                  <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-leaf" />
                  {o}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="eyebrow mb-4 text-muted">{servicesPage.deliverablesLabel}</h2>
            <ul className="flex flex-wrap gap-2">
              {service.deliverables.map((d) => (
                <li key={d} className="rounded-full border border-line bg-paper px-3.5 py-1.5 text-sm">
                  {d}
                </li>
              ))}
            </ul>
          </div>
        </FadeIn>
      </div>

      <nav aria-label="More services" className="relative mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5 text-sm">
        <Link href={`/services/${prev.slug}`} className="group">
          <span className="eyebrow text-muted">← {servicesPage.prev}</span>
          <span className="mt-1 block font-medium transition-colors group-hover:text-forest">{prev.title}</span>
        </Link>
        <Link href={`/services/${next.slug}`} className="group text-right">
          <span className="eyebrow text-muted">{servicesPage.next} →</span>
          <span className="mt-1 block font-medium transition-colors group-hover:text-forest">{next.title}</span>
        </Link>
      </nav>
    </Screen>
  );
}
