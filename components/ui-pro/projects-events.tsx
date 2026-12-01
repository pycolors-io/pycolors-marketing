"use client";

import type { ComponentProps } from "react";
import { Link } from "@/lib/i18n/navigation";
import { trackMoneyPathEvent } from "@/lib/analytics";
import { projectsCompositions } from "@/lib/products/projects-catalog";
import { catalogSurface } from "@/lib/blocks/measurement";
import { PROJECTS_SLUG } from "@/lib/products/projects-preview";

type Action = "demo" | "code" | "integration" | "public_block" | "contact";

export function trackProjects(action: Action, catalogId?: string) {
  const pathname = window.location.pathname;
  const surface = catalogSurface(pathname);
  const id =
    catalogId ??
    (surface === "composition-detail"
      ? pathname.split("/").filter(Boolean).at(-1)
      : undefined);
  const entry = projectsCompositions.find((item) => item.file === id);
  trackMoneyPathEvent({
    event: "projects_engagement",
    productSlug: PROJECTS_SLUG,
    status: action,
    catalogSurface: surface,
    entryId: entry?.file ?? null,
    categoryId: entry?.catalogCategory ?? null,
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
