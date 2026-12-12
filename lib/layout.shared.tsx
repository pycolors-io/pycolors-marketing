import type { BaseLayoutProps, LinkItemType } from "fumadocs-ui/layouts/shared";
import {
  AppWindow,
  BookOpen,
  Boxes,
  Compass,
  History,
  LayoutDashboard,
  LayoutGrid,
  LayoutTemplate,
  ListFilter,
  Map,
  MonitorPlay,
  MousePointerClick,
  Newspaper,
  Package2,
  PanelTop,
  PanelsTopLeft,
  Layers3,
  Smartphone,
  Tag,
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
  hint?: string;
};

export type ProductMenuGroupItem = ResourceMenuItem & {
  badge?: { kind: "price" | "status"; label: string };
};

export type ProductFamilyId = "starters" | "ui" | "templates" | "ai";

export type ProductMenuGroup = {
  id: ProductFamilyId;
  title: string;
  items: [
    ProductMenuGroupItem,
    ProductMenuGroupItem,
    ProductMenuGroupItem,
    ProductMenuGroupItem,
  ];
};

export type ResourceMenuItem = PrimaryNavItem & {
  description: string;
  icon: LucideIcon;
};

export type PrimaryMenu = "products" | "resources";

const docsLink = { label: "Docs", href: "/docs" };
const pricingLink = { label: "Pricing", href: "/pricing" };

export const PRIMARY_NAV_ITEMS: (
  PrimaryNavItem | { label: string; menu: PrimaryMenu }
)[] = [
  { label: "Products", menu: "products" },
  docsLink,
  { label: "Resources", menu: "resources" },
  pricingLink,
];

export const MOBILE_BROWSE_NAV_ITEMS = PRIMARY_NAV_ITEMS.filter(
  (item) => "href" in item,
);

export const PRODUCT_MENU_GROUPS: ProductMenuGroup[] = [
  {
    id: "starters",
    title: "PyColors Starters",
    items: [
      {
        label: "Starter Pro Web",
        href: PRODUCT_DISPLAY["starter-pro"].href,
        description: "Authentication, billing and dashboard.",
        icon: AppWindow,
        badge: {
          kind: "price",
          label: PRODUCT_DISPLAY["starter-pro"].priceLabel,
        },
      },
      {
        label: "Starter Pro Mobile",
        href: PRODUCT_DISPLAY["starter-pro-mobile"].href,
        description: "Native app with its backend.",
        icon: Smartphone,
        badge: {
          kind: "price",
          label: PRODUCT_DISPLAY["starter-pro-mobile"].priceLabel,
        },
      },
      {
        label: "Starter Pro Fullstack",
        href: PRODUCT_DISPLAY["starter-pro-fullstack"].href,
        description: "Web, Mobile and shared API.",
        icon: Layers3,
        badge: {
          kind: "price",
          label: PRODUCT_DISPLAY["starter-pro-fullstack"].priceLabel,
        },
      },
      {
        label: "Starter Free",
        href: "/starters/free",
        description: "Explore SaaS screens and sample flows.",
        icon: LayoutDashboard,
        badge: { kind: "price", label: STARTER_FREE_PRICE_LABEL },
      },
    ],
  },
  {
    id: "ui",
    title: "PyColors UI",
    items: [
      {
        label: "UI Library",
        href: "/ui",
        description: "Open-source React component library.",
        icon: Package2,
      },
      {
        label: "Components",
        href: "/ui/components",
        description: "Browse and test UI components.",
        icon: ListFilter,
      },
      {
        label: "Blocks",
        href: "/blocks",
        description: "Tables, dashboards and AI chat.",
        icon: Boxes,
      },
      {
        label: "Projects · UI Pro",
        href: "/ui-pro",
        description: "Premium project management workspace.",
        icon: PanelsTopLeft,
      },
    ],
  },
  {
    id: "templates",
    title: "PyColors Templates",
    items: [
      {
        label: "NA-AI Landing",
        href: PRODUCT_DISPLAY["na-ai-landing"].href,
        description: "Landing page for AI and SaaS.",
        icon: LayoutTemplate,
        badge: {
          kind: "price",
          label: PRODUCT_DISPLAY["na-ai-landing"].priceLabel,
        },
      },
      {
        label: "Kitebase",
        href: "/templates/kitebase",
        description: "Landing page for developer tools.",
        icon: PanelTop,
        badge: { kind: "price", label: STARTER_FREE_PRICE_LABEL },
      },
      {
        label: "All Templates",
        href: "/templates",
        description: "Explore website templates.",
        icon: LayoutGrid,
      },
      {
        label: "Template Docs",
        href: "/docs/templates",
        description: "Setup, customize and deploy.",
        icon: BookOpen,
      },
    ],
  },
];

/** Shortcuts at the foot of the desktop Products menu and in the mobile menu. */
export const PRODUCT_MENU_QUICK_LINKS: PrimaryNavItem[] = [
  { label: "Compare Starters", href: "/starters" },
  { label: "Examples", href: "/ui/examples" },
  {
    label: "Theme Builder",
    href: "/tools/theme-builder",
    hint: "Python & Plotly",
  },
  { label: "Compare Products", href: pricingLink.href },
];

export const PRODUCT_MENU_DEMO = {
  label: "Starter Pro Demo",
  href: "/demo#demo-pro",
} as const satisfies PrimaryNavItem;

export const RESOURCE_MENU_GROUPS: {
  title: string;
  items: ResourceMenuItem[];
}[] = [
  {
    title: "Learn",
    items: [
      {
        ...docsLink,
        description: "Install, configure and ship",
        icon: BookOpen,
      },
      {
        label: "Guides",
        href: "/guides",
        description: "Practical build steps",
        icon: Compass,
      },
      {
        label: "UI Explorer",
        href: UI_EXPLORER_URL,
        description: "Try component variants and states",
        icon: MousePointerClick,
      },
      {
        label: "Demos",
        href: "/demo",
        description: "Choose a starter demo",
        icon: MonitorPlay,
      },
    ],
  },
  {
    title: "Follow",
    items: [
      {
        label: "Blog",
        href: "/blog",
        description: "Notes on building products",
        icon: Newspaper,
      },
      {
        label: "Changelog",
        href: "/changelog",
        description: "Updates across the ecosystem",
        icon: History,
      },
      {
        label: "Product releases",
        href: "/product-releases",
        description: "Versions and update guides",
        icon: Tag,
      },
      {
        label: "Roadmap",
        href: "/roadmap",
        description: "Planned and in progress",
        icon: Map,
      },
    ],
  },
];

export const RESOURCE_MENU_ITEMS: ResourceMenuItem[] =
  RESOURCE_MENU_GROUPS.flatMap((group) => group.items);

export const GITHUB_NAV_ITEM: PrimaryNavItem = {
  label: "GitHub",
  href: "https://github.com/pycolors",
};

/** Company links grouped in the Resources menu. */
export const PYCOLORS_NAV_ITEMS: PrimaryNavItem[] = [
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Open source", href: "/open-source" },
  { label: "Contact", href: "/contact" },
  GITHUB_NAV_ITEM,
];

// Every Resources destination, including the Company row.
export const RESOURCE_NAV_ITEMS: PrimaryNavItem[] = [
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
