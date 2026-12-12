"use client";

import { ArrowRight } from "lucide-react";
import { trackProjects } from "@/components/ui-pro/projects-events";
import { trackMoneyPathEvent } from "@/lib/analytics";
import {
  catalogSurface,
  type IntegrationGuide,
} from "@/lib/blocks/measurement";
import { Link } from "@/lib/i18n/navigation";
import { useCopy } from "@/lib/i18n/use-copy";
import { proDemoUrl } from "@/lib/pro-demo-url";
import { projectsCompositionHref } from "@/lib/products/projects-catalog";

export function IntegrationDemo({
  guide,
}: {
  readonly guide: IntegrationGuide;
}) {
  const t = useCopy();
  const projects = guide === "kanban";
  const href = projects
    ? `${projectsCompositionHref("project-board")}#preview`
    : proDemoUrl(guide === "invitations" ? "/admin" : "/billing");
  if (!href) return null;

  function requestDemo() {
    if (projects) {
      trackProjects("demo", "project-board");
      return;
    }
    // Only the configured demo is eligible. Keep the external URL out of GTM.
    trackMoneyPathEvent({
      event: "catalog_engagement",
      status: "demo",
      catalogSurface: catalogSurface(window.location.pathname),
      entryId: null,
      categoryId: null,
      access: "pro",
      packId: null,
      accessFilter: null,
      targetProduct: "starter-pro",
    });
  }

  return (
    <div className="not-prose my-6">
      <Link
        href={href}
        rel="noreferrer"
        onClick={requestDemo}
        className="inline-flex min-h-11 max-w-full items-center gap-2 rounded-sm text-sm font-medium text-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
      >
        {projects
          ? t("Preview the Projects Kanban board")
          : guide === "invitations"
            ? t("Explore workspace management in Starter Pro")
            : t("Explore billing in Starter Pro")}
        <ArrowRight className="size-4 shrink-0" aria-hidden="true" />
      </Link>
    </div>
  );
}
