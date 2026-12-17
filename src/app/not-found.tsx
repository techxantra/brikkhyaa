import type { Metadata } from "next";
import { LogoMark } from "@/components/brand/Logo";
import { Screen } from "@/components/layout/Screen";
import { ButtonLink } from "@/components/ui/Button";

export const metadata: Metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <Screen className="justify-center gap-7">
      <LogoMark className="size-20 -rotate-12 text-forest" />
      <p className="eyebrow text-forest">404</p>
      <h1 className="display-lg max-w-[14ch]">
        This branch hasn’t <span className="accent">grown yet.</span>
      </h1>
      <p className="max-w-md text-lg text-muted">The page you’re looking for doesn’t exist or has moved.</p>
      <div>
        <ButtonLink href="/" variant="accent">
          Back to home
        </ButtonLink>
      </div>
    </Screen>
  );
}
