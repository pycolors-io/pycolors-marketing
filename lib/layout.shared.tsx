import type { BaseLayoutProps, LinkItemType } from "fumadocs-ui/layouts/shared";
import {
  Boxes,
  BookOpen,
  Code2,
  Component,
  History,
  Layers3,
  LayoutTemplate,
  Package2,
  PanelsTopLeft,
  Newspaper,
  Map,
  Rocket,
  Sparkles,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import { UI_EXPLORER_URL } from "@/lib/docs/ui-explorer";
import {
  PRODUCT_DISPLAY,
  STARTER_FREE_PRICE_LABEL,
} from "@/lib/products/public-catalog";

export type PrimaryNavItem = {
  label: string;
  href: string;
};

export type ProductMenuGroupItem = {
  label: string;
  href: string;
  description: string;
  icon: LucideIcon;
  badge?: { kind: "price" | "status"; label: string };
  documentation?: {
    href: string;
    description: string;
    label?: string;
  };
};

export type ProductMenuGroup = {
  title: string;
  items: ProductMenuGroupItem[];
};

export type PrimaryMenu = "products" | "resources";

export const PRIMARY_NAV_ITEMS: [
  PrimaryNavItem,
  ...(PrimaryNavItem | { label: string; menu: PrimaryMenu })[],
] = [
  { label: "SaaS starters", href: "/starters" },
  { label: "Products", menu: "products" },
  { label: "Pricing", href: "/pricing" },
  { label: "Docs", href: "/docs" },
  { label: "Resources", menu: "resources" },
];

const PRODUCT_FAMILIES: ProductMenuGroup[] = [
  {
    title: "Build your interface",
    items: [
      {
        label: "UI Library",
        href: "/ui",
        description: "React primitives for your interface.",
        icon: Package2,
        documentation: {
          href: "/docs/ui",
          description: "Install and use React primitives.",
        },
      },
      {
        label: "UI Components",
        href: "/ui/components",
        description: "Live previews and component guides.",
        icon: Component,
      },
      {
        label: "Blocks",
        href: "/blocks",
        description: "Discover Free and Pro compositions.",
        icon: Boxes,
        documentation: {
          href: "/docs/blocks",
          description: "Compose application screens and flows.",
        },
      },
      {
        label: "PyColors UI Pro",
        href: "/ui-pro",
        description: "UI packs for existing React web apps.",
        icon: PanelsTopLeft,
        badge: { kind: "status", label: "Private preview" },
      },
    ],
  },
  {
    title: "Start your application",
    items: [
      {
        label: "Starter Free",
        href: "/starters/free",
        description: "SaaS screens with mocked flows.",
        icon: Layers3,
        badge: { kind: "price", label: STARTER_FREE_PRICE_LABEL },
        documentation: {
          href: "/docs/starter",
          description: "Set up the frontend SaaS starter.",
        },
      },
      {
        label: "Starter Pro Web",
        href: "/starters/pro",
        description: "Better Auth and Stripe foundations.",
        icon: Rocket,
        badge: {
          kind: "price",
          label: PRODUCT_DISPLAY["starter-pro"].priceLabel,
        },
        documentation: {
          label: "Starter Pro",
          href: "/docs/starter-pro",
          description: "Configure auth, billing and backend services.",
        },
      },
      {
        label: "Starter Pro Mobile",
        href: "/starters/mobile",
        description: "Native app and compatible backend source.",
        icon: Smartphone,
        badge: {
          kind: "price",
          label: PRODUCT_DISPLAY["starter-pro-mobile"].priceLabel,
        },
        documentation: {
          href: "/docs/starter-pro/mobile",
          description: "Set up native source and its backend.",
        },
      },
      {
        label: "Starter Pro Fullstack",
        href: "/starters/fullstack",
        description: "Web, Mobile and shared API source.",
        icon: Layers3,
        badge: {
          kind: "price",
          label: PRODUCT_DISPLAY["starter-pro-fullstack"].priceLabel,
        },
        documentation: {
          href: "/docs/starter-pro/fullstack",
          description: "Connect Web and Mobile to one backend.",
        },
      },
    ],
  },
  {
    title: "Design and launch",
    items: [
      {
        label: "Theme Builder",
        href: "/tools/theme-builder",
        description: "Preview and export color tokens.",
        icon: Sparkles,
        documentation: {
          label: "Design system",
          href: "/docs/design-system",
          description: "Understand colors, tokens and themes.",
        },
      },
      {
        label: "NA-AI Landing",
        href: "/templates/na-ai-landing",
        description: "Landing page for AI and SaaS.",
        icon: LayoutTemplate,
        badge: {
          kind: "price",
          label: PRODUCT_DISPLAY["na-ai-landing"].priceLabel,
        },
        documentation: {
          label: "NA-AI Landing",
          href: "/docs/templates/na-ai-landing",
          description: "Customize and deploy your landing page.",
        },
      },
    ],
  },
];

// The shared global menu groups products by starting point in both contexts.
const products = PRODUCT_FAMILIES.flatMap((group) => group.items);

export const PRODUCT_MENU_GROUPS: ProductMenuGroup[] = [
  {
    title: "Starter Pro",
    items: products.filter((item) =>
      ["/starters/pro", "/starters/mobile", "/starters/fullstack"].includes(
        item.href,
      ),
    ),
  },
  {
    title: "Build your interface",
    items: products.filter((item) =>
      [
        "/ui",
        "/ui/components",
        "/blocks",
        "/ui-pro",
        "/tools/theme-builder",
      ].includes(item.href),
    ),
  },
  {
    title: "Other starting points",
    items: [
      ...products.filter((item) =>
        ["/starters/free", "/templates/na-ai-landing"].includes(item.href),
      ),
      {
        label: "Templates",
        href: "/templates",
        description: "A focused starting point for your website.",
        icon: LayoutTemplate,
        documentation: {
          href: "/docs/templates",
          description: "A focused starting point for your website.",
        },
      },
    ],
  },
];

export const PRODUCT_MENU_SECONDARY_ITEMS: PrimaryNavItem[] = [
  { label: "Compare Starters", href: "/starters" },
];

export const MOBILE_BROWSE_NAV_ITEMS: PrimaryNavItem[] = [
  { label: "UI examples", href: "/ui/examples" },
  { label: "Pricing", href: "/pricing" },
];

export const RESOURCE_MENU_ITEMS = [
  {
    label: "Demos",
    href: "/demo",
    description: "Choose a starter demo",
    icon: PanelsTopLeft,
  },
  {
    label: "UI Explorer",
    href: UI_EXPLORER_URL,
    description: "Try components, variants and interactions.",
    icon: PanelsTopLeft,
  },
  {
    label: "Guides",
    href: "/guides",
    description: "Practical steps for building with PyColors.",
    icon: BookOpen,
  },
  {
    label: "Services",
    href: "/services",
    description: "Implementation and support",
    icon: Code2,
  },
  {
    label: "Blog",
    href: "/blog",
    description: "Notes on interfaces, products and development.",
    icon: Newspaper,
  },
  {
    label: "Product releases",
    href: "/product-releases",
    description: "Versions and update guides for your purchased source.",
    icon: History,
  },
  {
    label: "Changelog",
    href: "/changelog",
    description: "Follow updates across the PyColors ecosystem.",
    icon: History,
  },
  {
    label: "Roadmap",
    href: "/roadmap",
    description: "See what is planned and in progress.",
    icon: Map,
  },
] satisfies (PrimaryNavItem & { description: string; icon: LucideIcon })[];

export const RESOURCE_MENU_GROUPS = [
  { title: "Explore", items: RESOURCE_MENU_ITEMS.slice(0, 4) },
  { title: "Product updates", items: RESOURCE_MENU_ITEMS.slice(4) },
];

export const GITHUB_NAV_ITEM: PrimaryNavItem = {
  label: "GitHub",
  href: "https://github.com/pycolors",
};

export const PYCOLORS_NAV_ITEMS: PrimaryNavItem[] = [
  { label: "Open source", href: "/open-source" },
  { label: "About PyColors", href: "/about" },
  { label: "Contact", href: "/contact" },
  GITHUB_NAV_ITEM,
];

// Mobile navigation also includes direct access to Docs and supplied docs links.
export const RESOURCE_NAV_ITEMS: PrimaryNavItem[] = [
  { label: "Docs", href: "/docs" },
  ...RESOURCE_MENU_ITEMS,
  ...PYCOLORS_NAV_ITEMS,
];

/**
 * Optional: if we later re-enable Fumadocs built-in navigation.
 */
export const layoutLinks: LinkItemType[] = PRIMARY_NAV_ITEMS.flatMap((item) =>
  "href" in item
    ? [
        {
          type: "main" as const,
          text: item.label,
          url: item.href,
          active: "nested-url" as const,
        },
      ]
    : [],
);

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      enabled: false,
      transparentMode: "none",
    },
    searchToggle: { enabled: false },
    themeSwitch: { enabled: false },
  };
}
