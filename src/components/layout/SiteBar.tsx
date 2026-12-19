import Link from "next/link";
import { WhatsAppButton } from "@/components/contact/WhatsAppButton";
import { MotionToggle } from "@/components/motion/MotionToggle";
import { LocalClock } from "@/components/ui/LocalClock";
import { SiteBarFrame } from "./SiteBarFrame";
import { legalNav, siteBarCopy } from "@/content/navigation";
import { site } from "@/content/site";
import { scramblePhone } from "@/lib/phone";

/**
 * The slim bar along the bottom of the page (pinned on the home screen): legal links,
 * email, WhatsApp, live local time and the motion switch. On phones it sits at the
 * end of the page, above the tab bar.
 */
export function SiteBar() {
  const phone = scramblePhone(site.phone, site.whatsapp || site.phone.replace(/\D/g, ""));
  return (
    <SiteBarFrame>
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span>
            © {new Date().getFullYear()} {site.legalName}. {siteBarCopy.rights}
          </span>
          <Link href="/industries" className="hover:text-ink">
            Industries
          </Link>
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
          <WhatsAppButton data={phone} className="hover:text-ink" />
          <LocalClock className="eyebrow !text-[0.68rem]" />
          <MotionToggle className="hover:text-ink" />
        </div>
    </SiteBarFrame>
  );
}
