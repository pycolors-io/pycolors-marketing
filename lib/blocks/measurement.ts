import { pageSlugs } from "@/lib/saas-pages";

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

export function catalogSurface(pathname: string) {
  const path = normalizedPath(pathname);
  if (path.startsWith("/docs/blocks/")) return "block-docs";
  if (path === "/pages") return "pages";
  const page = Object.values(pageSlugs).find(
    (slug) => path === `/pages/${slug}`,
  );
  if (page) return `page-${page}`;
  if (path === "/blocks") return "blocks";
  if (path.startsWith("/blocks/")) return "block-detail";
  if (path === "/ui-pro") return "ui-pro";
  if (path === "/ui-pro/projects") return "projects-pack";
  if (path.startsWith("/ui-pro/components/")) return "composition-detail";
  if (path === "/pricing" || path === "/tarifs") return "pricing";
  if (path.startsWith("/starters/")) return "starter";
  if (path === "/templates" || path.startsWith("/templates/"))
    return "templates";
  if (path === "/ui") return "ui";
  const guide = integrationGuide(pathname);
  return guide ? `guide-${guide}` : null;
}
