// The client receives these public identifiers, not the catalogue copy or images.
export interface CatalogIdentity {
  readonly id: string;
  readonly category: string;
  readonly access: "free" | "pro";
  readonly pack: "projects" | null;
}

export function catalogSurface(pathname: string) {
  const path = pathname.replace(/^\/(?:fr|en)(?=\/|$)/, "").replace(/\/$/, "");
  if (path.startsWith("/docs/blocks/")) return "block-docs";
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
  return null;
}
