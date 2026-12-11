// Navigation metadata only; Block implementations remain in content/blocks.
export const BLOCK_CATEGORIES = [
  {
    slug: "app-shells",
    label: "Application shells",
    description:
      "Structure an app with sidebar navigation or a conversational workspace.",
    cover: "responsive-sidebar",
  },
  {
    slug: "auth",
    label: "Authentication",
    description: "Build sign-in, registration and password recovery screens.",
    cover: "sign-in",
  },
  {
    slug: "commerce",
    label: "Commerce",
    description: "Compare plans, show payment methods and list invoices.",
    cover: "billing-overview",
  },
  {
    slug: "account",
    label: "Account & workspace",
    description:
      "Guide onboarding, manage members and follow workspace activity.",
    cover: "onboarding-checklist",
  },
  {
    slug: "data",
    label: "Data & records",
    description:
      "Filter a data table, compare metrics and browse release notes.",
    cover: "stats-overview",
  },
  {
    slug: "feedback",
    label: "Feedback & states",
    description:
      "Give users a next step when a view is empty or a search returns no results.",
    cover: "empty-state-panel",
  },
] as const;

export const CHANGELOG_BLOCK = {
  id: "data/changelog-page",
  title: "Changelog page",
  category: "Data & records",
  description:
    "Highlight the latest release and let readers expand earlier notes in a compact timeline.",
  href: "/docs/blocks/data/changelog-page",
} as const;

export const changelogShowcaseHref = "/blocks/marketing/changelog-page";

export const BLOCKS_CATALOG = [
  {
    id: "app-shells/ai-chat",
    title: "AI chat",
    category: "Application shells",
    description:
      "Follow a streamed reply, stop it or retry a message in a chat interface.",
    href: "/docs/blocks/app-shells/ai-chat",
  },
  {
    id: "app-shells/responsive-sidebar",
    title: "Responsive sidebar",
    category: "Application shells",
    description:
      "Switch between sidebar navigation on desktop and a slide-out menu on mobile.",
    href: "/docs/blocks/app-shells/responsive-sidebar",
  },
  {
    id: "auth/sign-in",
    title: "Sign in",
    category: "Authentication",
    description:
      "Try signing in with email and password or choose the GitHub option.",
    href: "/docs/blocks/auth/sign-in",
  },
  {
    id: "auth/sign-up",
    title: "Sign up",
    category: "Authentication",
    description: "Collect account details and consent in a registration form.",
    href: "/docs/blocks/auth/sign-up",
  },
  {
    id: "auth/password-recovery",
    title: "Password recovery",
    category: "Authentication",
    description:
      "Request a password reset and show the next step after submission.",
    href: "/docs/blocks/auth/password-recovery",
  },
  CHANGELOG_BLOCK,
  {
    id: "data/stats-overview",
    title: "Stats overview",
    category: "Data & records",
    description:
      "Compare key metrics for a reporting period and see how each one has changed.",
    href: "/docs/blocks/data/stats-overview",
  },
  {
    id: "data/data-table",
    title: "Data table",
    category: "Data & records",
    description:
      "Search by name, filter by status and sort a column. Change the number of rows per page to try pagination.",
    href: "/docs/blocks/data/data-table",
    nextStep: {
      product: "projects",
      href: "/docs/guides/projects#saved-views-and-kanban",
      label: "Try saved views and Kanban in Projects",
      description:
        "Save a view in the Projects demo, then open the Kanban board. Your Block filters stay in the Block.",
    },
  },
  {
    id: "account/onboarding-checklist",
    title: "Onboarding checklist",
    category: "Account & workspace",
    description:
      "Show the steps to set up a workspace and track which ones are complete.",
    href: "/docs/blocks/account/onboarding-checklist",
  },
  {
    id: "account/settings-panel",
    title: "Settings panel",
    category: "Account & workspace",
    description:
      "Edit settings in a form with field validation and save feedback.",
    href: "/docs/blocks/account/settings-panel",
  },
  {
    id: "commerce/pricing-plans",
    title: "Pricing plans",
    category: "Commerce",
    description:
      "Compare plan prices and features, then switch the billing period.",
    href: "/docs/blocks/commerce/pricing-plans",
  },
  {
    id: "commerce/billing-overview",
    title: "Billing overview",
    category: "Commerce",
    description:
      "See the current plan, renewal date and payment details in one panel.",
    href: "/docs/blocks/commerce/billing-overview",
    nextStep: {
      product: "starter-pro",
      href: "/docs/starter-pro/billing-testing",
      label: "Open the Starter Pro Web Stripe guide",
      description:
        "This Block uses sample invoices. Follow the guide to test billing in a separate Stripe test environment.",
    },
  },
  {
    id: "commerce/payment-method",
    title: "Payment method",
    category: "Commerce",
    description:
      "Show the saved payment method, its expiry date and the billing contact.",
    href: "/docs/blocks/commerce/payment-method",
  },
  {
    id: "commerce/invoice-history",
    title: "Invoice history",
    category: "Commerce",
    description:
      "List invoices with their date, amount, payment status and available actions.",
    href: "/docs/blocks/commerce/invoice-history",
  },
  {
    id: "feedback/empty-state-panel",
    title: "Empty state panel",
    category: "Feedback & states",
    description:
      "Offer a first action in an empty workspace or help users recover from an empty search.",
    href: "/docs/blocks/feedback/empty-state-panel",
  },
  {
    id: "account/workspace-members",
    title: "Workspace members",
    category: "Account & workspace",
    description:
      "List workspace members with their role, status and available actions.",
    href: "/docs/blocks/account/workspace-members",
    nextStep: {
      product: "starter-pro",
      href: "/docs/starter-pro/local-development#explore-the-isolated-demo",
      label: "Explore member roles in Starter Pro Web",
      description:
        "See how the isolated Web demo handles invitations and role changes.",
    },
  },
  {
    id: "account/workspace-invitations",
    title: "Workspace invitations",
    category: "Account & workspace",
    description:
      "Review invitations by recipient, role, status and expiry date.",
    href: "/docs/blocks/account/workspace-invitations",
  },
  {
    id: "account/audit-log",
    title: "Audit log",
    category: "Account & workspace",
    description:
      "Browse a chronological record of workspace events with timestamps and event details.",
    href: "/docs/blocks/account/audit-log",
  },
] as const;

export type BlockCatalogEntry = (typeof BLOCKS_CATALOG)[number];
