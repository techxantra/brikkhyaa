import { FadeIn, Reveal } from "@/components/motion/Reveal";
import { JsonLd } from "@/components/ui/JsonLd";
import { cn } from "@/lib/cn";
import { breadcrumbLd } from "@/lib/jsonld";

/** Eyebrow, serif title and optional intro at the top of a screen. */
export function ScreenTitle({
  eyebrow,
  title,
  accent,
  intro,
  trail,
  size = "lg",
  className,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  intro?: string;
  /** Page trail for search engines (Home is added automatically). */
  trail?: { name: string; path: string }[];
  size?: "lg" | "md";
  className?: string;
}) {
  return (
    <div className={className}>
      {trail && <JsonLd data={breadcrumbLd(trail)} />}
      <p className="eyebrow mb-5 flex items-center gap-3 text-forest short:mb-3">
        <span aria-hidden className="size-1.5 rounded-full bg-leaf" />
        {eyebrow}
      </p>
      <Reveal as="h1" trigger="load" className={cn(size === "lg" ? "display-lg" : "display-md", "max-w-[16ch]")}>
        {title} {accent && <span className="accent">{accent}</span>}
      </Reveal>
      {intro && (
        <FadeIn delay={0.3}>
          <p className="mt-6 max-w-lg text-base leading-relaxed text-muted md:text-lg short:mt-3 short:text-base">{intro}</p>
        </FadeIn>
      )}
    </div>
  );
}
