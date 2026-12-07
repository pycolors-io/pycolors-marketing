import {
  BLOCK_CATEGORIES,
  BLOCKS_CATALOG,
  CHANGELOG_BLOCK,
  changelogShowcaseHref,
} from "./catalog";
import {
  projectsCategories,
  projectsCompositions,
  projectsCompositionHref,
  projectsGuideHref,
  projectsPackHref,
} from "../products/projects-catalog";

// Only BLOCKS_CATALOG is eligible for the public copy, ZIP and preview routes.
const freeEntries = BLOCKS_CATALOG.map((block) => {
  const category = BLOCK_CATEGORIES.find(
    (item) => item.label === block.category,
  );
  if (!category) throw new Error(`Unknown Block category for ${block.id}`);
  return {
    id: block.id,
    title: block.title,
    description: block.description,
    category: category.slug,
    nature: "block",
    access: "free",
    availability: "public",
    integration: "copy-source",
    pack: null,
    href: block.id === CHANGELOG_BLOCK.id ? changelogShowcaseHref : block.href,
    demoHref: `/blocks/${block.id}/preview`,
    guideHref: block.href,
    preview: "interactive",
    block,
  } as const;
});

const proEntries = projectsCompositions.map((composition) => {
  const href = projectsCompositionHref(composition.file);
  return {
    id: composition.file,
    title: composition.title,
    description: composition.summary ?? composition.body,
    category: composition.catalogCategory,
    nature: composition.kind,
    access: "pro",
    availability: "private-preview",
    integration: composition.integration,
    pack: "projects",
    packHref: projectsPackHref,
    href,
    demoHref: `${href}#preview`,
    guideHref: projectsGuideHref,
    preview: "screenshot",
    composition,
  } as const;
});

export const catalogEntries = [...freeEntries, ...proEntries];
export type CatalogEntry = (typeof catalogEntries)[number];
export type CatalogAccess = CatalogEntry["access"] | "all";

export function parseCatalogAccess(
  value: string | string[] | undefined,
): CatalogAccess | null {
  if (value === undefined || value === "all") return "all";
  return value === "free" || value === "pro" ? value : null;
}

export const projectsPackCompositions = proEntries.map(
  (entry) => entry.composition,
);
export const projectsPackGroups = projectsCategories
  .map((category) => ({
    ...category,
    entries: projectsPackCompositions
      .filter((entry) => entry.category === category.id)
      .sort((a, b) => a.categoryOrder - b.categoryOrder),
  }))
  .filter((group) => group.entries.length > 0);

export function catalogGroups(access: CatalogAccess | null) {
  return BLOCK_CATEGORIES.map((category) => ({
    ...category,
    description:
      access === "pro" && category.slug === "data"
        ? "Browse a project directory, inspect project details and edit records."
        : access === "pro" && category.slug === "account"
          ? "Track projects on a board and review activity across the workspace."
          : category.description,
    entries: catalogEntries.filter(
      (entry) =>
        entry.category === category.slug &&
        (access === "all" || entry.access === access),
    ),
  })).filter((group) => group.entries.length > 0);
}

export const catalogAccessOptions = [
  { id: "all", label: "All" },
  { id: "free", label: "Free" },
  { id: "pro", label: "Pro" },
] as const;
