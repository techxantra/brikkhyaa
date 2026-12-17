import { Screen } from "@/components/layout/Screen";
import { FadeIn } from "@/components/motion/Reveal";
import { ScreenTitle } from "@/components/ui/ScreenTitle";
import { lastUpdated } from "@/content/legal";
import { site } from "@/content/site";

/** Privacy / terms: one screen, title on the left, short sections on the right. */
export function LegalScreen({ title, path, sections }: { title: string; path: string; sections: { heading: string; body: string }[] }) {
  return (
    <Screen label={title}>
      <div className="grid flex-1 gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-4">
          <ScreenTitle eyebrow={`Last updated ${lastUpdated}`} title={title} trail={[{ name: title, path }]} size="md" />
          <p className="mt-6 text-muted">
            Questions?{" "}
            <a href={`mailto:${site.email}`} className="text-forest underline underline-offset-4">
              {site.email}
            </a>
          </p>
        </div>
        <FadeIn stagger={0.06} className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:col-span-7 lg:col-start-6">
          {sections.map((s) => (
            <section key={s.heading} className="border-t border-line pt-4">
              <h2 className="font-serif text-2xl tracking-tight">{s.heading}</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
            </section>
          ))}
        </FadeIn>
      </div>
    </Screen>
  );
}
