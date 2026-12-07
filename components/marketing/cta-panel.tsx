import { useCopy } from "@/lib/i18n/use-copy";
import styles from "./presentation.module.css";
import * as React from "react";
import { cn } from "@pycolors/ui";
import { SiteButton as Button } from "@/components/site-button";

import {
  marketingSurfaceToneClass,
  type MarketingHeadingLevel,
  type MarketingNavigationTone,
} from "./tones";

export type MarketingActionAlign = "left" | "center";

/** These catalogue names appear verbatim in both French and English invitations. */
const invitationAccents: Readonly<Record<string, string>> = {
  "Starter Pro": "web",
  "Starter Free": "free",
  templates: "template",
};

function productMentions(copy: React.ReactNode) {
  if (typeof copy !== "string") return copy;
  return copy
    .split(/\b(Starter Pro|Starter Free|templates)\b/u)
    .map((part, index) =>
      index % 2 === 0 ? (
        part
      ) : (
        <span key={index} data-mono-accent={invitationAccents[part]}>
          {part}
        </span>
      ),
    );
}

export type MarketingActionGroupProps = Readonly<{
  /** Caller-owned links/buttons in primary-first DOM order. */
  children: React.ReactNode;
  align?: MarketingActionAlign;
  className?: string;
}>;

export type MarketingCtaPanelProps = Readonly<{
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Usually a `MarketingActionGroup`. */
  actions?: React.ReactNode;
  tone?: MarketingNavigationTone;
  /** Optional presentation owned by the marketing app, independent of tone. */
  gradient?: "violet" | "blue" | "coral";
  align?: MarketingActionAlign;
  headingLevel?: MarketingHeadingLevel;
  titleId?: string;
  className?: string;
}>;

/**
 * Groups conversion actions without reordering them: the visual order always
 * matches the DOM order the caller wrote, so the primary action stays first
 * for keyboard and assistive-technology users.
 */
export function MarketingActionGroup({
  children,
  align = "left",
  className,
}: MarketingActionGroupProps) {
  const tSite = useCopy();

  return (
    <div
      className={cn(
        "flex flex-col flex-wrap gap-3 sm:flex-row sm:items-center",
        align === "center" ? "sm:justify-center" : "sm:justify-start",
        className,
      )}
    >
      {tSite(children)}
    </div>
  );
}

/**
 * Closing or in-section conversion surface.
 *
 * The panel owns heading, body, and action placement only. It never owns
 * checkout, pricing, or product behavior: actions stay caller-owned links or
 * buttons.
 */
export function MarketingCtaPanel({
  title,
  description,
  actions,
  tone = "neutral",
  gradient,
  align = "left",
  headingLevel = 2,
  titleId,
  className,
}: MarketingCtaPanelProps) {
  const tSite = useCopy();

  const Heading = `h${headingLevel}` as const;
  const isCentered = align === "center";

  return (
    <div
      data-gradient={gradient}
      data-marketing-reveal={gradient ? true : undefined}
      className={cn(
        "border",
        styles.cta,
        !gradient && marketingSurfaceToneClass[tone],
        isCentered ? "text-center" : "text-left",
        className,
      )}
    >
      <Heading
        id={titleId}
        className={cn("text-balance font-brand", styles.sectionHeading)}
      >
        {tSite(title)}
      </Heading>

      {description ? (
        <p
          className={cn(
            "mt-4 text-sm leading-7 text-muted-foreground",
            isCentered ? "mx-auto max-w-2xl" : "max-w-2xl",
          )}
        >
          {gradient ? productMentions(tSite(description)) : tSite(description)}
        </p>
      ) : null}

      {actions ? (
        <div className={cn("mt-8", styles.ctaActions)}>{tSite(actions)}</div>
      ) : null}
    </div>
  );
}

export type MarketingLinkButtonProps = Readonly<{
  /** Exactly one caller-owned Link or anchor, with its native props and ref. */
  children: React.ReactElement;
  variant?: "default" | "outline";
  className?: string;
}>;

/**
 * Existing public Button styling with shared marketing geometry. Long labels
 * may wrap instead of overflowing a fixed-height CTA. The child owns navigation.
 * This composition adds no click handler, router, state or disabled-link model.
 */
export function MarketingLinkButton({
  children,
  variant = "default",
  className,
}: MarketingLinkButtonProps) {
  const tSite = useCopy();

  return (
    <Button
      asChild
      size="lg"
      variant={variant}
      className={cn(
        "h-auto min-w-0 max-w-full shrink whitespace-normal rounded-full text-center",
        variant === "default" && "site-primary-action",
        className,
      )}
    >
      {tSite(children)}
    </Button>
  );
}
