import type { BLOCK_CATEGORIES, BlockCatalogEntry } from "./catalog";

// Only reviewed identifiers belong in the client. The catalogue parity tests
// check these projections against the server data, including each category.
export type CategoryId = (typeof BLOCK_CATEGORIES)[number]["slug"];

const blockIds = [
  "app-shells/ai-chat",
  "app-shells/responsive-sidebar",
  "auth/sign-in",
  "auth/sign-up",
  "auth/password-recovery",
  "data/stats-overview",
  "data/data-table",
  "data/changelog-page",
  "account/onboarding-checklist",
  "account/settings-panel",
  "account/workspace-members",
  "account/workspace-invitations",
  "account/audit-log",
  "commerce/pricing-plans",
  "commerce/billing-overview",
  "commerce/payment-method",
  "commerce/invoice-history",
  "feedback/empty-state-panel",
] as const satisfies readonly BlockCatalogEntry["id"][];

export const projectCategories = {
  "projects-list": "data",
  "project-details": "data",
  "project-editor": "data",
  "project-views": "data",
  "project-board": "account",
  "project-activity": "account",
  "project-overview": "data",
  "project-roadmap": "data",
  "project-allocation": "data",
} as const;

export const pageSlugs = {
  dashboard: "saas-dashboard",
  team: "team-management",
  billing: "billing",
} as const;

// Shared by the page definitions and the client-side ZIP allowlist. Keep
// descriptions, source files and the full gallery out of the analytics bundle.
const shell = [
  "app-shells/responsive-sidebar",
  "feedback/empty-state-panel",
] as const;
export type BlockId = (typeof blockIds)[number];
export const pageBlockIds = {
  [pageSlugs.dashboard]: ["data/data-table", "data/stats-overview", ...shell],
  [pageSlugs.team]: [
    "account/workspace-members",
    "account/workspace-invitations",
    ...shell,
  ],
  [pageSlugs.billing]: [
    "commerce/billing-overview",
    "commerce/payment-method",
    "commerce/invoice-history",
    ...shell,
  ],
} as const satisfies Record<
  (typeof pageSlugs)[keyof typeof pageSlugs],
  readonly BlockId[]
>;

const pageCategories = {
  [pageSlugs.dashboard]: "data",
  [pageSlugs.team]: "account",
  [pageSlugs.billing]: "commerce",
} as const;

export type ProjectId = keyof typeof projectCategories;
export type EntryId = BlockId | ProjectId | keyof typeof pageCategories;
const blocks = new Set<string>(blockIds);
const categories = new Set(blockIds.map((id) => id.split("/")[0]));

export function isProjectId(value: unknown): value is ProjectId {
  return typeof value === "string" && Object.hasOwn(projectCategories, value);
}

export function isBlockId(value: unknown): value is BlockId {
  return typeof value === "string" && blocks.has(value);
}

export function isEntryId(value: unknown): value is EntryId {
  return (
    typeof value === "string" &&
    (isBlockId(value) ||
      isProjectId(value) ||
      Object.hasOwn(pageCategories, value))
  );
}

export function isCategoryId(value: unknown): value is CategoryId {
  return typeof value === "string" && categories.has(value);
}

export function matchesCatalogEntry(
  id: EntryId,
  category: CategoryId | null,
  access: CatalogIdentity["access"] | null,
  pack: CatalogIdentity["pack"],
) {
  if (isProjectId(id))
    return (
      access === "pro" &&
      pack === "projects" &&
      category === projectCategories[id]
    );
  if (access !== "free" || pack !== null) return false;
  if (isBlockId(id)) return category === id.split("/")[0];
  return category === pageCategories[id];
}

// The client receives these public identifiers, not the catalogue copy or images.
export interface CatalogIdentity {
  readonly id: string;
  readonly category: string;
  readonly access: "free" | "pro";
  readonly pack: "projects" | null;
}

function normalizedPath(path: string) {
  return path.replace(/^\/(?:fr|en)(?=\/|$)/, "").replace(/\/$/, "");
}

// Block previews, Docs and personalized Theme Builder documents are not ZIP
// surfaces. Do not infer identity from the file tree, the DOM or a URL suffix.
export function blockZipSurface(pathname: string, id: BlockId) {
  const path = normalizedPath(pathname);
  if (path === "/blocks") return "blocks";
  if (
    path === "/blocks/" + id.split("/")[0] ||
    (path === "/blocks/marketing/changelog-page" &&
      id === "data/changelog-page")
  )
    return "block-detail";
  const slug = Object.values(pageSlugs).find(
    (slug) => path === "/pages/" + slug,
  );
  if (!slug || !pageBlockIds[slug].some((block) => block === id)) return null;
  return `page-${slug}` as const;
}

export type BlockZipSurface = NonNullable<ReturnType<typeof blockZipSurface>>;

export function integrationGuide(path: string) {
  switch (normalizedPath(path)) {
    case "/docs/guides/projects":
      return "kanban";
    case "/docs/guides/workspace-invitations":
      return "invitations";
    case "/docs/starter-pro/billing-testing":
      return "billing";
    default:
      return null;
  }
}

export type IntegrationGuide = NonNullable<ReturnType<typeof integrationGuide>>;

const routes = [
  ["/pages", "pages"],
  ["/blocks", "blocks"],
  ["/ui-pro", "ui-pro"],
  ["/ui-pro/projects", "projects-pack"],
  ["/templates", "templates"],
  ["/ui", "ui"],
  ...Object.values(pageSlugs).map(
    (slug) => [`/pages/${slug}`, `page-${slug}`] as const,
  ),
] as const;

const prefixes = [
  ["/docs/blocks/", "block-docs"],
  ["/blocks/", "block-detail"],
  ["/ui-pro/components/", "composition-detail"],
  ["/starters/", "starter"],
  ["/templates/", "templates"],
] as const;

const guideSurfaces = {
  kanban: "guide-kanban",
  invitations: "guide-invitations",
  billing: "guide-billing",
} as const satisfies Record<IntegrationGuide, string>;

export function isPricingPath(path: string) {
  return path === "/pricing" || path === "/fr/tarifs" || path === "/en/pricing";
}

export function catalogSurface(pathname: string) {
  if (isPricingPath(pathname.replace(/\/$/, ""))) return "pricing";
  const path = normalizedPath(pathname);
  const surface =
    routes.find(([route]) => route === path) ??
    prefixes.find(([prefix]) => path.startsWith(prefix));
  if (surface) return surface[1];
  const guide = integrationGuide(pathname);
  return guide ? guideSurfaces[guide] : null;
}

export type CatalogSurface = ReturnType<typeof catalogSurface>;
const surfaces = new Set<string>([
  "pricing",
  ...routes.map(([, surface]) => surface),
  ...prefixes.map(([, surface]) => surface),
  ...Object.values(guideSurfaces),
]);

export function isCatalogSurface(value: unknown): value is CatalogSurface {
  return value === null || (typeof value === "string" && surfaces.has(value));
}
