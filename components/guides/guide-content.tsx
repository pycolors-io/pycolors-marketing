import { useCopy } from "@/lib/i18n/use-copy";
import type { ReactNode } from "react";
import { Link } from "@/lib/i18n/navigation";
import { ArrowRight, Lightbulb } from "lucide-react";
import { cn } from "@pycolors/ui";
import { MarketingLinkButton } from "@/components/marketing/cta-panel";
import styles from "./guide-article.module.css";

export function GuideSection({
  id,
  title,
  description,
  children,
}: Readonly<{
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}>) {
  const tSite = useCopy();

  return (
    <section id={id} aria-labelledby={`${id}-title`} className={styles.section}>
      <div className="mb-6 space-y-3">
        <h2
          id={`${id}-title`}
          className="font-brand text-xl font-semibold leading-snug tracking-heading text-foreground sm:text-2xl"
        >
          {tSite(title)}
        </h2>
        {description ? (
          <p className="max-w-2xl text-sm leading-7 text-muted-foreground">
            {tSite(description)}
          </p>
        ) : null}
      </div>
      <div className="space-y-6 text-[15px] leading-7 text-muted-foreground">
        {tSite(children)}
      </div>
    </section>
  );
}

export function GuideChecklistCard({
  title,
  items,
}: Readonly<{ title: string; items: string[] }>) {
  const tSite = useCopy();

  return (
    <div className={styles.checklist}>
      <p className="text-sm font-semibold leading-6 text-foreground">
        {tSite(title)}
      </p>
      <ul className="mt-4 space-y-2.5 text-sm leading-6 text-muted-foreground">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-2.5 size-1 shrink-0 rounded-full bg-muted-foreground/60"
            />
            <span>{tSite(item)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function GuideCallout({
  children,
  className,
}: Readonly<{ children: ReactNode; className?: string }>) {
  const tSite = useCopy();

  return (
    <aside role="note" className={cn(styles.callout, className)}>
      {tSite(children)}
    </aside>
  );
}

export function GuideCalloutTitle({
  children,
}: Readonly<{ children: ReactNode }>) {
  const tSite = useCopy();

  return (
    <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-foreground">
      <Lightbulb
        className="size-4 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      {tSite(children)}
    </p>
  );
}

export function GuideCalloutDescription({
  children,
}: Readonly<{ children: ReactNode }>) {
  const tSite = useCopy();

  return (
    <div className="text-sm leading-7 text-muted-foreground">
      {tSite(children)}
    </div>
  );
}

export function GuideNextSteps({
  title,
  description,
  primary,
}: Readonly<{
  title: string;
  description?: string;
  primary?: { href: string; label: string };
}>) {
  const tSite = useCopy();

  return (
    <section
      id="next-steps"
      aria-labelledby="next-steps-title"
      className={styles.nextStepsBand}
    >
      <div className={styles.nextSteps}>
        <p className="text-xs font-medium text-muted-foreground">
          {tSite("From understanding to implementation")}
        </p>
        <h2
          id="next-steps-title"
          className="mt-4 font-brand text-xl font-semibold tracking-heading sm:text-2xl"
        >
          {tSite(title)}
        </h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">
          {tSite(
            description ??
              "Explore the interface in Starter Free. Starter Pro adds auth, billing and database foundations; configure your providers and build the logic specific to your product.",
          )}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <MarketingLinkButton variant="outline">
            <Link href={primary?.href ?? "/starters/free"}>
              {tSite(primary?.label ?? "Start with Starter Free")}
            </Link>
          </MarketingLinkButton>
          <Link href="/starters/pro" className={styles.textLink}>
            {tSite("Explore Starter Pro")}
            {tSite(" ")}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
