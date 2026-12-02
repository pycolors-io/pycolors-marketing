import { useLocale } from "next-intl";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import {
  LATEST_MARKETING_RELEASE,
  MARKETING_RELEASE_HREF,
} from "@/lib/marketing-release";

const linkClassName =
  "inline-flex min-h-8 min-w-0 max-w-full flex-wrap items-center justify-center gap-x-2 gap-y-0 py-1 text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transition-none max-sm:min-h-11 [@media(pointer:coarse)]:min-h-11";

/** The latest publicly announced release, kept in sync with the Changelog. */
export function HomeAnnouncement() {
  const tSite = useCopy();
  const locale = useLocale();
  const date = new Intl.DateTimeFormat(locale, {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(`${LATEST_MARKETING_RELEASE.dateISO}T00:00:00Z`));

  return (
    <aside
      data-home-announcement
      aria-label={tSite("Latest release")}
      className="flex min-w-0 flex-wrap items-center justify-center gap-x-3 px-1 text-center text-xs leading-5 sm:gap-x-4"
    >
      <Link href={MARKETING_RELEASE_HREF} className={linkClassName}>
        <span className="text-primary/80">{tSite("Latest release")}</span>
        <span className="text-[13px]">{tSite("What’s new in PyColors")}</span>
        <span className="sr-only">
          {" · "}v{LATEST_MARKETING_RELEASE.version}
          {" · "}
          <time dateTime={LATEST_MARKETING_RELEASE.dateISO}>{date}</time>
        </span>
      </Link>
      <span
        aria-hidden="true"
        className="hidden h-3 w-px shrink-0 bg-border-strong sm:block"
      />
      <a href="#start-with-pycolors" className={linkClassName}>
        {tSite("Explore products")}
      </a>
    </aside>
  );
}
