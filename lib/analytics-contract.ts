import type {
  BlockId,
  BlockZipSurface,
  CatalogSurface,
  CategoryId,
  EntryId,
  ProjectId,
} from "./blocks/measurement";
import { PROJECTS_NAME, PROJECTS_SLUG } from "./products/projects-slug";
import {
  getPublicProduct,
  type PublicProductDisplay,
} from "./products/public-catalog";

// Requires separate review under #159. No consent setting, URL or provider
// configuration can enable these candidate signals.
export const blockZipMeasurementApproved = false;

export type BlockZipEvent = {
  readonly entryId: BlockId;
  readonly catalogSurface: BlockZipSurface;
} & (
  | { readonly event: "block_zip_exposed" }
  | { readonly event: "block_zip_requested" }
);

export const catalogActions = [
  "category",
  "filter",
  "entry",
  "demo",
  "code",
  "guide",
  "product",
  "contact",
] as const;
export const catalogFilters = ["all", "free", "pro"] as const;
export const catalogProducts = [
  "ui",
  "blocks",
  "ui-pro",
  "projects",
  "starter-pro",
  "templates",
] as const;
export const projectsActions = [
  "demo",
  "code",
  "integration",
  "public_block",
  "contact",
] as const;
export type ProjectsAction = (typeof projectsActions)[number];

const downloads = [
  "theme_download_requested",
  "plotly_download_requested",
] as const;
export type PythonDownloadStatus = (typeof downloads)[number];
export const pythonActions = [
  ...downloads,
  "guide_requested",
  "demo_requested",
] as const;
export const paymentStatuses = [
  "paid",
  "unpaid",
  "no_payment_required",
] as const;
export const claimStatuses = ["missing_token", "unavailable", "ready"] as const;

export const docsDestinations = {
  en: [
    "/starters/free",
    "/starters/pro",
    "/starters/mobile",
    "/starters/fullstack",
    "/pricing",
  ],
  fr: [
    "/fr/starters/free",
    "/fr/starters/pro",
    "/fr/starters/mobile",
    "/fr/starters/fullstack",
    "/fr/tarifs",
  ],
} as const;

export function isAllowed<T extends string>(
  values: readonly T[],
  value: unknown,
): value is T {
  return values.some((item) => item === value);
}

type CatalogEngagement = {
  readonly event: "catalog_engagement";
  readonly status: (typeof catalogActions)[number];
  readonly catalogSurface: CatalogSurface;
  readonly entryId: EntryId | null;
  readonly categoryId: CategoryId | null;
  readonly access: "free" | "pro" | null;
  readonly packId: "projects" | null;
  readonly accessFilter: (typeof catalogFilters)[number] | null;
  readonly targetProduct: (typeof catalogProducts)[number] | null;
};

type ProjectsEngagement = {
  readonly event: "projects_engagement";
  readonly status: ProjectsAction;
  readonly productSlug: typeof PROJECTS_SLUG;
  readonly catalogSurface: CatalogSurface;
  readonly entryId: ProjectId | null;
  readonly categoryId: "account" | "data" | null;
  readonly access: "pro";
  readonly packId: "projects";
  readonly accessFilter: null;
  readonly targetProduct: null;
};

type Product = {
  readonly productSlug:
    PublicProductDisplay["slug"] | typeof PROJECTS_SLUG | null;
  readonly productName:
    PublicProductDisplay["name"] | typeof PROJECTS_NAME | null;
};

// API responses and button inputs can carry arbitrary strings. Neither a
// display label nor an unknown slug can identify a product on its own.
export function publicProduct(slug: unknown, name: unknown): Product {
  const product =
    slug === PROJECTS_SLUG
      ? ({ slug: PROJECTS_SLUG, name: PROJECTS_NAME } as const)
      : typeof slug === "string"
        ? getPublicProduct(slug)
        : undefined;
  return {
    productSlug: product?.slug ?? null,
    productName: product && name === product.name ? product.name : null,
  };
}

export type CheckoutAction =
  | { readonly event: "buy_clicked" }
  | { readonly event: "checkout_redirect_started" }
  | { readonly event: "checkout_redirect_failed"; readonly status: "error" };

type ClaimView = {
  readonly event: "claim_page_viewed";
  readonly page: "/orders/claim";
} & (Product | { readonly productSlug?: never; readonly productName?: never });

export type PageView =
  | (Product & {
      readonly event: "checkout_success_viewed";
      readonly page: "/checkout/success";
      readonly status: (typeof paymentStatuses)[number] | null;
    })
  | {
      readonly event: "checkout_cancel_viewed";
      readonly page: "/checkout/cancel";
    }
  | (ClaimView & { readonly status: (typeof claimStatuses)[number] })
  | {
      readonly event: "recovery_page_viewed";
      readonly page: "/orders/recover";
      readonly status: "viewed";
    };

export type AnalyticsEvent =
  | CatalogEngagement
  | BlockZipEvent
  | ProjectsEngagement
  | {
      readonly event: "python_engagement";
      readonly status: (typeof pythonActions)[number];
    }
  | {
      readonly event: "docs_commercial_link_clicked";
      readonly page: string;
      readonly destination: (typeof docsDestinations)[keyof typeof docsDestinations][number];
    }
  | (CheckoutAction & Product & { readonly page: string })
  | PageView;

// Only these two neutralizations differ from the component contract.
export type AnalyticsPayload =
  | Exclude<AnalyticsEvent, CheckoutAction | ClaimView>
  | (CheckoutAction & Product & { readonly page?: string })
  | (ClaimView & { readonly status: (typeof claimStatuses)[number] | null });
