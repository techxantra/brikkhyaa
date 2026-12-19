import { ContactForm } from "@/components/contact/ContactForm";
import { RevealPhone } from "@/components/contact/RevealPhone";
import { HiddenSeed } from "@/components/discovery/HiddenSeed";
import { Screen } from "@/components/layout/Screen";
import { FadeIn } from "@/components/motion/Reveal";
import { ScreenTitle } from "@/components/ui/ScreenTitle";
import { contactPage, enquiryTypes, type EnquiryTypeId } from "@/content/contact";
import { getService } from "@/content/services";
import { fullAddress, site } from "@/content/site";
import { scramblePhone } from "@/lib/phone";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: contactPage.metaTitle,
  description: contactPage.metaDescription,
  path: "/contact",
});

type Props = { searchParams: Promise<{ type?: string; service?: string }> };

export default async function ContactPage({ searchParams }: Props) {
  const { type, service } = await searchParams;
  const initialType = enquiryTypes.some((t) => t.id === type) ? (type as EnquiryTypeId) : undefined;
  const serviceInfo = service ? getService(service) : undefined;

  // Scrambled on the server: the plain number is never sent in the HTML.
  const phone = scramblePhone(site.phone, site.whatsapp || site.phone.replace(/\D/g, ""));

  return (
    <Screen label={contactPage.metaTitle}>
      <div className="grid flex-1 gap-10 lg:grid-cols-12">
        <div className="flex flex-col lg:col-span-4">
          <ScreenTitle eyebrow={contactPage.eyebrow} title={contactPage.title} accent={contactPage.titleAccent} intro={contactPage.intro} trail={[{ name: "Contact", path: "/contact" }]} size="md" />

          <FadeIn delay={0.4} className="dark-section mt-8 space-y-6 rounded-[1.5rem] bg-ink p-6 text-paper lg:mt-auto short:space-y-4 short:p-5 short:lg:mt-6">
            <div>
              <p className="eyebrow mb-3 text-muted-dark short:mb-2">
                {contactPage.call} · {contactPage.whatsapp}
              </p>
              <div className="relative">
                <RevealPhone data={phone} />
                <HiddenSeed id="phone" tone="dark" className="top-3 right-2" placement="left" />
              </div>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1 short:gap-4">
              <div>
                <p className="eyebrow mb-2 text-muted-dark">{contactPage.emailLabel}</p>
                <a href={`mailto:${site.email}`} className="break-all underline decoration-paper/30 underline-offset-4 hover:decoration-accent-soft">
                  {site.email}
                </a>
              </div>
              <div>
                <p className="eyebrow mb-2 text-muted-dark">{contactPage.hoursLabel}</p>
                <ul className="space-y-0.5 text-sm text-paper/80 short:space-y-0">
                  {site.hours.map((h) => (
                    <li key={h.days}>
                      {h.days}: <span className="text-paper/55">{h.time}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div>
              <p className="eyebrow mb-2 text-muted-dark">{contactPage.visitLabel}</p>
              <address className="text-sm leading-relaxed not-italic text-paper/80">{fullAddress}</address>
              <a href={site.mapUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-sm text-accent-soft hover:underline">
                {contactPage.openMap} ↗
              </a>
            </div>
          </FadeIn>
        </div>

        <FadeIn delay={0.2} className="lg:col-span-8">
          <div className="relative rounded-[1.5rem] border border-line bg-paper p-5 shadow-[0_30px_60px_-40px_rgb(11_31_23/0.25)] md:p-8 lg:max-h-[calc(100dvh-12.5rem)] lg:overflow-y-auto lg:overscroll-contain">
            {serviceInfo && (
              <p className="mb-6 inline-flex items-center gap-2 rounded-full bg-paper-2 px-4 py-2 text-sm">
                <span aria-hidden className="size-1.5 rounded-full bg-leaf" />
                Enquiring about <strong className="font-medium">{serviceInfo.title}</strong>
              </p>
            )}
            <ContactForm initialType={initialType} service={serviceInfo?.slug} />
          </div>
        </FadeIn>
      </div>
    </Screen>
  );
}
