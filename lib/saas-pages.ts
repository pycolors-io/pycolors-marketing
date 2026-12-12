import type { BlockCatalogEntry } from "@/lib/blocks/catalog";
import { projectsGuideHref } from "@/lib/products/projects-catalog";

export const pageSlugs = {
  dashboard: "saas-dashboard",
  team: "team-management",
  billing: "billing",
} as const;

const shell = [
  "app-shells/responsive-sidebar",
  "feedback/empty-state-panel",
] as const;
const commonStates = ["default", "loading", "empty", "error"] as const;

export const gallery = {
  title: "Pages",
  seoTitle: "React SaaS pages built with PyColors UI",
  description:
    "Try complete SaaS screens built with PyColors UI. Explore each interaction, then take the free React Blocks into your app.",
  href: "/pages",
};

export const saasPages = [
  {
    id: "dashboard",
    slug: pageSlugs.dashboard,
    title: "SaaS dashboard",
    nav: "Dashboard",
    seoTitle: "React SaaS dashboard example for Next.js",
    description:
      "Track project activity, sort by lead and pause work from a searchable table. See how the totals change as you go.",
    blocks: ["data/data-table", "data/stats-overview", ...shell],
    states: commonStates,
    empty: "No projects in this workspace",
    guide: projectsGuideHref,
    responsibilities:
      "Scope queries to the signed-in workspace. Authorize and save status changes on the server. Compute totals over all projects and apply search, sort and pagination to the table.",
    product: "projects",
    action: "Try Projects in UI Pro",
    context:
      "Manage the same work in a Kanban board and an activity feed with Projects. Its source requires a separate licence.",
  },
  {
    id: "team",
    slug: pageSlugs.team,
    title: "Team management",
    nav: "Team",
    seoTitle: "React team management page with roles and invitations",
    description:
      "Find a teammate by role, invite a new member and revoke a pending invitation. No email is sent and no account is created.",
    blocks: [
      "account/workspace-members",
      "account/workspace-invitations",
      ...shell,
    ],
    states: [...commonStates, "denied"],
    empty: "No members or pending invitations",
    guide: "/docs/guides/workspace-invitations",
    responsibilities:
      "Authenticate members and check permissions for each workspace on the server. Persist roles, isolate member lists and manage invitation delivery, expiry, acceptance and revocation.",
    product: "/admin",
    action: "Try team management in Starter Pro Web",
    context:
      "Explore the admin view in the hosted Starter Pro Web demo with a sample workspace.",
  },
  {
    id: "billing",
    slug: pageSlugs.billing,
    title: "Billing",
    nav: "Billing",
    seoTitle: "React SaaS billing page example with invoices",
    description:
      "Inspect a subscription, open an invoice and retry a failed payment. All amounts are fictional and independent of PyColors pricing.",
    blocks: [
      "commerce/billing-overview",
      "commerce/payment-method",
      "commerce/invoice-history",
      ...shell,
    ],
    states: [...commonStates, "failed"],
    empty: "No subscription or invoices yet",
    guide: "/docs/starter-pro/billing-testing",
    responsibilities:
      "Authorize billing access per workspace. Read subscriptions and invoices from your server, reconcile provider events and confirm the payment result before updating access. Only display masked card details.",
    product: "/billing",
    action: "Try billing in Starter Pro Web",
    context:
      "Explore the hosted Starter Pro Web billing demo with sample data. No charges are made.",
  },
] as const satisfies readonly {
  id: keyof typeof pageSlugs;
  slug: string;
  title: string;
  nav: string;
  seoTitle: string;
  description: string;
  blocks: readonly [BlockCatalogEntry["id"], ...BlockCatalogEntry["id"][]];
  states: readonly string[];
  empty: string;
  guide: string;
  responsibilities: string;
  product: "projects" | "/admin" | "/billing";
  action: string;
  context: string;
}[];

export type SaasPage = (typeof saasPages)[number];
export type PageState = SaasPage["states"][number];

export function pageHref(page: SaasPage) {
  return `${gallery.href}/${page.slug}`;
}

export function pageForBlock(id: BlockCatalogEntry["id"]) {
  return saasPages.find((page) => page.blocks[0] === id);
}
