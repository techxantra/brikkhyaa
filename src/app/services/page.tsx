import { Screen } from "@/components/layout/Screen";
import { ServicesExplorer } from "@/components/sections/ServicesExplorer";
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
    <Screen label={servicesPage.metaTitle}>
      <JsonLd data={serviceListLd(services)} />
      <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
        <ScreenTitle
          eyebrow={servicesPage.eyebrow}
          title={servicesPage.title}
          accent={servicesPage.titleAccent}
          trail={[{ name: "Services", path: "/services" }]}
          size="md"
          className="lg:col-span-7"
        />
        <p className="max-w-md text-muted lg:col-span-5 lg:justify-self-end">{servicesPage.intro}</p>
      </div>
      <div className="mt-8 flex flex-1 flex-col">
        <ServicesExplorer />
      </div>
    </Screen>
  );
}
