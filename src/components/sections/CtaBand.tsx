import { WhatsAppButton } from "@/components/contact/WhatsAppButton";
import { FadeIn } from "@/components/motion/Reveal";
import { ButtonLink } from "@/components/ui/Button";
import { ctaBand } from "@/content/navigation";
import { site } from "@/content/site";
import { scramblePhone } from "@/lib/phone";

/** Closing call to action for the longer pages: contact form or WhatsApp. */
export function CtaBand() {
  const phone = scramblePhone(site.phone, site.whatsapp || site.phone.replace(/\D/g, ""));
  return (
    <FadeIn className="dark-section relative mt-20 overflow-hidden rounded-[2rem] bg-ink px-6 py-12 text-paper md:px-12 md:py-16">
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 size-80 rounded-full border border-paper/10" />
      <div aria-hidden className="pointer-events-none absolute -top-10 -right-10 size-52 rounded-full border border-paper/10" />
      <div className="relative grid gap-8 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-8">
          <p className="eyebrow flex items-center gap-3 text-accent-soft">
            <span aria-hidden className="size-1.5 rounded-full bg-accent-soft" />
            {ctaBand.eyebrow}
          </p>
          <h2 className="mt-5 font-serif text-4xl leading-[1.02] md:text-6xl">{ctaBand.title}</h2>
          <p className="mt-5 max-w-xl text-paper/70 md:text-lg">{ctaBand.body}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 lg:col-span-4 lg:justify-end">
          <ButtonLink href={ctaBand.primary.href} variant="light">
            {ctaBand.primary.label}
          </ButtonLink>
          <WhatsAppButton
            data={phone}
            label={ctaBand.secondary}
            className="rounded-full border border-paper/25 px-5 py-3 text-sm font-medium transition-colors hover:border-paper"
          />
        </div>
      </div>
    </FadeIn>
  );
}
