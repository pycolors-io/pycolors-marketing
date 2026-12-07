import { useCopy } from "@/lib/i18n/use-copy";
import * as React from "react";
import { Badge, cn } from "@pycolors/ui";
import { GraphiteTitle, type GraphiteTitleTone } from "./graphite-title";
import styles from "./presentation.module.css";

type PageHeroBadge = {
  label: string;
  className?: string;
  variant?: "secondary" | "outline";
  icon?: React.ReactNode;
};

export type PageHeroProps = {
  "data-graphite-ink"?: boolean;
  "data-graphite-intro"?: boolean | "inset";
  "data-graphite-panel"?: boolean | "surface" | "inset";
  /** Compact, undecorated introduction for content-led company/trust pages. */
  variant?: "default" | "compact";
  /** Keep an established hero composition outside shared editorial refinements. */
  composition?: "editorial" | "original";
  badges?: PageHeroBadge[];
  title: string | React.ReactElement;
  /** Exact phrase in the localized title. Short product names can stand alone. */
  titleAccent?: string;
  titleTone?: GraphiteTitleTone;
  subtitle?: string;
  description?: string;
  actions?: React.ReactNode;
  pills?: string[];
  extra?: React.ReactNode;
  /** Optional decorative layer, outside the content's width constraint. */
  background?: React.ReactNode;
  className?: string;
  contentClassName?: string;
  badgesClassName?: string;
  actionsClassName?: string;
  pillsClassName?: string;
  extraClassName?: string;
  align?: "center" | "left";
  maxWidth?: "3xl" | "4xl" | "5xl";
};

function Pill({ children }: Readonly<{ children: React.ReactNode }>) {
  const tSite = useCopy();

  return (
    <span className="inline-flex items-center rounded-md border border-border-subtle bg-background/70 px-2.5 py-1 text-[11px] font-medium text-muted-foreground backdrop-blur">
      {tSite(children)}
    </span>
  );
}

function getMaxWidthClass(maxWidth: PageHeroProps["maxWidth"]) {
  switch (maxWidth) {
    case "3xl":
      return "max-w-3xl";
    case "5xl":
      return "max-w-5xl";
    case "4xl":
    default:
      return "max-w-4xl";
  }
}

export function PageHero({
  variant = "default",
  composition = "editorial",
  badges = [],
  title,
  titleAccent,
  titleTone,
  subtitle,
  description,
  actions,
  pills = [],
  extra,
  background,
  className,
  contentClassName,
  badgesClassName,
  actionsClassName,
  pillsClassName,
  extraClassName,
  align = "center",
  maxWidth = "4xl",
  ...surfaceAttributes
}: PageHeroProps) {
  const tSite = useCopy();

  const isCentered = align === "center";
  const isCompact = variant === "compact";
  const maxWidthClass = getMaxWidthClass(maxWidth);

  return (
    <section
      {...surfaceAttributes}
      data-hero-composition={composition}
      data-heading-align={align}
      className={cn(
        "relative",
        composition === "editorial" && styles.editorialHero,
        !isCompact && "overflow-hidden px-6 sm:px-8 lg:px-12",
        !isCompact && styles.hero,
        className,
      )}
    >
      {tSite(background)}

      <div
        data-marketing-reveal
        className={cn(
          "relative mx-auto",
          styles.heroContent,
          maxWidthClass,
          isCentered ? "text-center" : "text-left",
          contentClassName,
        )}
      >
        {badges.length > 0 ? (
          <div
            className={cn(
              "flex flex-wrap items-center gap-2",
              isCentered ? "justify-center" : "justify-start",
              styles.heroBadges,
              badgesClassName,
            )}
          >
            {badges.map((badge) => (
              <Badge
                key={`${badge.label}-${badge.variant ?? "secondary"}`}
                variant={badge.variant ?? "outline"}
                className={cn(
                  "gap-1.5 rounded-md border-border-subtle px-2.5 py-1 text-[11px] font-medium",
                  badge.className,
                )}
              >
                {tSite(badge.icon ? badge.icon : null)}
                {tSite(badge.label)}
              </Badge>
            ))}
          </div>
        ) : null}

        <h1
          className={cn(
            "text-balance font-brand text-foreground",
            styles.heroTitle,
            isCompact
              ? "text-3xl leading-[1.15] sm:text-4xl lg:text-5xl"
              : "text-4xl leading-[1.1] sm:text-5xl lg:text-[4rem]",
            badges.length > 0 ? (isCompact ? "mt-5" : "mt-7") : "mt-0",
          )}
        >
          <GraphiteTitle phrase={titleAccent} tone={titleTone}>
            {tSite(title)}
          </GraphiteTitle>

          {subtitle ? (
            <span
              data-hero-subtitle
              className="mt-3 block font-medium tracking-[-0.025em] text-muted-foreground"
            >
              {tSite(subtitle)}
            </span>
          ) : null}
        </h1>

        {description ? (
          <p
            className={cn(
              "mt-5 max-w-[65ch] text-pretty text-[15px] leading-7 text-muted-foreground sm:mt-6 sm:text-base sm:leading-8",
              styles.heroDescription,
              isCentered && "mx-auto",
            )}
          >
            {tSite(description)}
          </p>
        ) : null}

        {actions ? (
          <div
            data-hero-actions
            className={cn(
              "flex flex-col gap-3 sm:flex-row sm:items-center",
              isCompact && "flex-wrap",
              "mt-7 sm:mt-8",
              isCentered ? "justify-center" : "justify-start",
              styles.heroActions,
              actionsClassName,
            )}
          >
            {tSite(actions)}
          </div>
        ) : null}

        {pills.length > 0 ? (
          <div
            className={cn(
              "mt-7 flex flex-wrap gap-2",
              styles.heroPills,
              isCentered ? "justify-center" : "justify-start",
              pillsClassName,
            )}
          >
            {pills.map((pill) => (
              <Pill key={pill}>{tSite(pill)}</Pill>
            ))}
          </div>
        ) : null}

        {extra ? (
          <div
            className={cn(
              styles.heroExtra,
              isCompact ? "mt-6" : "mt-10",
              extraClassName,
            )}
          >
            {tSite(extra)}
          </div>
        ) : null}
      </div>
    </section>
  );
}
