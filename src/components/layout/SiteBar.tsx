import Link from "next/link";
import { MotionToggle } from "@/components/motion/MotionToggle";
import { LocalClock } from "@/components/ui/LocalClock";
import { legalNav, siteBarCopy } from "@/content/navigation";
import { site } from "@/content/site";

/**
 * The slim bar along the bottom of every screen (desktop): legal links,
 * email, live local time and the motion switch. On phones it sits at the
 * end of the page, above the tab bar.
 */
export function SiteBar() {
  return (
    <div className="pb-tabbar md:pointer-events-none md:fixed md:inset-x-0 md:bottom-0 md:z-40 md:pb-0">
      <div className="shell flex flex-col gap-3 border-t border-line py-4 text-xs text-muted md:pointer-events-auto md:flex-row md:items-center md:justify-between md:border-0 md:bg-paper/85 md:py-3.5 md:backdrop-blur">
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            © {new Date().getFullYear()} {site.legalName}. {siteBarCopy.rights}
          </span>
          {legalNav.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-ink">
              {l.label}
            </Link>
          ))}
        </p>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <a href={`mailto:${site.email}`} className="hover:text-ink">
            {site.email}
          </a>
          <LocalClock className="eyebrow !text-[0.68rem]" />
          <MotionToggle className="hover:text-ink" />
        </div>
      </div>
    </div>
  );
}
