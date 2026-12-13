"use client";

import type { ComponentProps } from "react";
import { Link } from "@/lib/i18n/navigation";
import { trackMoneyPathEvent } from "@/lib/analytics";
import type { ProjectsAction as Action } from "@/lib/analytics-contract";
import {
  catalogSurface,
  isProjectId,
  projectCategories,
} from "@/lib/blocks/measurement";
import { PROJECTS_SLUG } from "@/lib/products/projects-slug";

export function trackProjects(action: Action, catalogId?: string) {
  const pathname = window.location.pathname;
  const surface = catalogSurface(pathname);
  const id =
    catalogId ??
    (surface === "composition-detail"
      ? pathname.split("/").filter(Boolean).at(-1)
      : undefined);
  const entryId = isProjectId(id) ? id : null;
  trackMoneyPathEvent({
    event: "projects_engagement",
    productSlug: PROJECTS_SLUG,
    status: action,
    catalogSurface: surface,
    entryId,
    categoryId: entryId ? projectCategories[entryId] : null,
    access: "pro",
    packId: "projects",
    accessFilter: null,
    targetProduct: null,
  });
}

export function ProjectsLink({
  action,
  ...props
}: ComponentProps<typeof Link> & { action: Action }) {
  return <Link {...props} onClick={() => trackProjects(action)} />;
}

export function ProjectsAnchor({
  action,
  ...props
}: ComponentProps<"a"> & { action: Action }) {
  return <a {...props} onClick={() => trackProjects(action)} />;
}
