import Link from "next/link";
import type { ReactNode } from "react";
import { FadeIn } from "@/components/motion/Reveal";
import { stages } from "@/content/ecosystem";

/** The four working stages as cards: name, promise and what actually happens. */
export function HowWeDeliver({ title, aside }: { title: string; aside?: ReactNode }) {
  return (
    <section className="mt-20">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="flex items-center font-serif text-4xl leading-none md:text-5xl">
          {title}
          {aside}
        </h2>
        <Link href="/about" className="text-sm font-medium text-forest underline-offset-4 hover:underline">
          More about how we work →
        </Link>
      </div>
      <FadeIn as="ol" stagger={0.07} className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stages.map((s, k) => (
          <li key={s.id} className="relative rounded-[1.5rem] border border-line p-6">
            <span className="grid size-9 place-items-center rounded-full border border-forest/40 font-mono text-xs text-forest">0{k + 1}</span>
            <h3 className="mt-5 font-serif text-3xl leading-none">{s.name}</h3>
            <p className="mt-3 font-medium leading-snug">{s.body}</p>
            <p className="mt-3 text-sm leading-relaxed text-muted">{s.detail}</p>
          </li>
        ))}
      </FadeIn>
    </section>
  );
}
