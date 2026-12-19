import { CanopyExplorer } from "@/components/services/CanopyExplorer";
import { JsonLd } from "@/components/ui/JsonLd";
import { ScreenTitle } from "@/components/ui/ScreenTitle";
import { services, servicesPage } from "@/content/services";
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
      <div className="shell relative flex min-h-[100dvh] flex-col pt-24 pb-10 md:pt-28 lg:h-[100dvh] lg:min-h-[44rem] lg:pb-16 short:pt-24">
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
      </div>
    </section>
  );
}
