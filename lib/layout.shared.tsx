import type { BaseLayoutProps, LinkItemType } from "fumadocs-ui/layouts/shared";
import {
  AppWindow,
  BookOpen,
  Boxes,
  Columns3,
  Compass,
  History,
  LayoutDashboard,
  LayoutGrid,
  LayoutTemplate,
  Map,
  MonitorPlay,
  MousePointerClick,
  Newspaper,
  Package2,
  Palette,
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
};

export type ProductMenuGroupItem = {
  /** Accessible name. */
  label: string;
  /** Visible name when the group title already gives the context. */
  shortLabel?: string;
  href: string;
  description: string;
  icon: LucideIcon;
  badge?: { kind: "price" | "status"; label: string };
  /** Secondary destinations rendered as small links under the entry. */
  links?: PrimaryNavItem[];
};

export type ProductMenuGroup = {
  title: string;
  items: ProductMenuGroupItem[];
};

export type ResourceMenuItem = PrimaryNavItem & {
  description: string;
  icon: LucideIcon;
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

export const PRODUCT_MENU_GROUPS: ProductMenuGroup[] = [
  {
    title: "Starter Pro",
    items: [
      {
        label: "Starter Pro Web",
        shortLabel: "Web",
        href: "/starters/pro",
        description: "Auth, billing and dashboard",
        icon: AppWindow,
        badge: {
          kind: "price",
          label: PRODUCT_DISPLAY["starter-pro"].priceLabel,
        },
      },
      {
        label: "Starter Pro Mobile",
        shortLabel: "Mobile",
        href: "/starters/mobile",
        description: "Native app with its backend",
        icon: Smartphone,
        badge: {
          kind: "price",
          label: PRODUCT_DISPLAY["starter-pro-mobile"].priceLabel,
        },
      },
      {
        label: "Starter Pro Fullstack",
        shortLabel: "Fullstack",
        href: "/starters/fullstack",
        description: "Web, Mobile and shared API",
        icon: Layers3,
        badge: {
          kind: "price",
          label: PRODUCT_DISPLAY["starter-pro-fullstack"].priceLabel,
        },
      },
      {
        label: "Compare starters",
        href: "/starters",
        description: "Pick the right licence",
        icon: Columns3,
      },
    ],
  },
  {
    title: "Build your interface",
    items: [
      {
        label: "PyColors UI",
        href: "/ui",
        description: "Accessible React primitives",
        icon: Package2,
      },
      {
        label: "Blocks",
        href: "/blocks",
        description: "Free and Pro compositions",
        icon: Boxes,
      },
      {
        label: "PyColors UI Pro",
        href: "/ui-pro",
        description: "UI packs for React apps",
        icon: PanelsTopLeft,
        badge: { kind: "status", label: "Private preview" },
      },
      {
        label: "Theme Builder",
        href: "/tools/theme-builder",
        description: "Preview and export tokens",
        icon: Palette,
      },
    ],
  },
  {
    title: "Free & templates",
    items: [
      {
        label: "Starter Free",
        href: "/starters/free",
        description: "SaaS screens, mocked flows",
        icon: LayoutDashboard,
        badge: { kind: "price", label: STARTER_FREE_PRICE_LABEL },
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
      },
      {
        label: "Kitebase",
        href: "/templates/kitebase",
        description: "Landing page for developer tools",
        icon: PanelTop,
        badge: { kind: "price", label: STARTER_FREE_PRICE_LABEL },
      },
      {
        label: "All templates",
        href: "/templates",
        description: "Browse every template",
        icon: LayoutGrid,
      },
    ],
  },
];

/** Secondary Products destinations shown as the card's footer row. */
export const PRODUCT_MENU_QUICK_LINKS: PrimaryNavItem[] = [
  { label: "Components", href: "/ui/components" },
  { label: "Examples", href: "/ui/examples" },
  { label: "Compare products", href: "/pricing" },
];

/** Destinations of the featured Starter Pro card in the desktop Products menu. */
export const PRODUCT_MENU_SECONDARY_ITEMS: PrimaryNavItem[] = [
  { label: "View the demo", href: "/demo#demo-pro" },
];

export const PRODUCT_MENU_FEATURE = {
  title: "Starter Pro Web",
  description: "Auth, billing and dashboard",
  image: {
    light: "/images/starters/pro/web-dashboard-landscape-light.webp",
    dark: "/images/starters/pro/web-dashboard-landscape-dark.webp",
    width: 1440,
    height: 1000,
  },
} as const;

export const MOBILE_BROWSE_NAV_ITEMS: PrimaryNavItem[] = [
  { label: "Docs", href: "/docs" },
  { label: "Pricing", href: "/pricing" },
];

export const RESOURCE_MENU_GROUPS: {
  title: string;
  items: ResourceMenuItem[];
}[] = [
  {
    title: "Learn",
    items: [
      {
        label: "Docs",
        href: "/docs",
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
        description: "Try components live",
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

/** Company links shown as a compact footer row in the Resources menu. */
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
