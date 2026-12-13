import { getPublicProduct } from "@/lib/products/public-catalog";
import { PROJECTS_NAME, PROJECTS_SLUG } from "@/lib/products/projects-slug";
import { projectsCompositions } from "@/lib/products/projects-catalog";
import { readPrivacyConsent } from "@/lib/privacy-consent";

type MoneyPathEventName =
  | "docs_commercial_link_clicked"
  | "catalog_engagement"
  | "projects_engagement"
  | "checkout_cancel_viewed"
  | "buy_clicked"
  | "checkout_redirect_started"
  | "checkout_redirect_failed"
  | "checkout_success_viewed"
  | "claim_page_viewed"
  | "recovery_page_viewed";

export type PythonDownloadStatus =
  "theme_download_requested" | "plotly_download_requested";

type PythonEngagement = {
  readonly event: "python_engagement";
  readonly status: PythonDownloadStatus | "guide_requested" | "demo_requested";
};

type MoneyPathEvent = PythonEngagement | CommercialEvent;

type CommercialEvent = {
  readonly event: MoneyPathEventName;
  readonly catalogSurface?: string | null;
  readonly entryId?: string | null;
  readonly categoryId?: string | null;
  readonly access?: "free" | "pro" | null;
  readonly accessFilter?: "all" | "free" | "pro" | null;
  readonly packId?: "projects" | null;
  readonly targetProduct?: string | null;
  readonly productSlug?: string | null;
  readonly productName?: string | null;
  readonly page?: string;
  readonly destination?: string;
  readonly status?: string | null;
};

type DataLayerWindow = Window & {
  dataLayer?: MoneyPathEvent[];
};

export function publicDocsPath(page: string) {
  const path = page.split(/[?#]/, 1)[0]?.replace(/\/$/, "");
  return path &&
    /^\/(?:(?:en|fr)\/)?docs(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/.test(path)
    ? path
    : null;
}

const checkoutPages = new Set([
  "/",
  "/blog",
  "/compare/build-vs-buy",
  "/guides",
  "/orders/claim",
  "/pricing",
  "/tarifs",
  "/starters",
  "/starters/free",
  "/starters/pro",
  "/starters/mobile",
  "/starters/fullstack",
  "/templates",
  "/templates/na-ai-landing",
  "/ui",
  "/ui/examples",
  "/ui/patterns",
  "/ui-pro",
  "/ui-pro/projects",
  "/upgrade",
  ...projectsCompositions.map(({ file }) => "/ui-pro/components/" + file),
]);

function checkoutPage(page: string | undefined) {
  if (!page?.startsWith("/")) return undefined;
  const path = page?.split(/[?#]/, 1)[0]?.replace(/\/$/, "") || "/";
  const route = path.replace(/^\/(?:fr|en)(?=\/|$)/, "") || "/";
  return checkoutPages.has(route) || publicDocsPath(route) ? path : undefined;
}

function publicProduct({ productSlug, productName }: CommercialEvent) {
  if (productSlug === undefined && productName === undefined) return {};
  const product =
    productSlug === PROJECTS_SLUG
      ? { slug: PROJECTS_SLUG, name: PROJECTS_NAME }
      : getPublicProduct(productSlug);
  return {
    productSlug: product?.slug ?? null,
    productName: product && productName === product.name ? product.name : null,
  };
}

// A structurally typed value can carry extra fields. Never enqueue the caller's
// object, even when it came from an already validated component.
function publicEvent(input: MoneyPathEvent): MoneyPathEvent | null {
  const { event, status } = input;
  switch (event) {
    case "python_engagement":
      return { event, status };
    case "docs_commercial_link_clicked": {
      const page = input.page && publicDocsPath(input.page);
      const destination = input.destination;
      if (
        !page ||
        !destination ||
        !/^\/(?:fr\/)?(?:starters\/(?:free|pro|mobile|fullstack)|pricing|tarifs)$/.test(
          destination,
        )
      )
        return null;
      return { event, page, destination };
    }
    case "catalog_engagement":
    case "projects_engagement": {
      // The public catalogue projection and named actions are resolved at the control.
      const {
        catalogSurface,
        entryId,
        categoryId,
        access,
        accessFilter,
        packId,
        targetProduct,
      } = input;
      return {
        event,
        status,
        catalogSurface,
        entryId,
        categoryId,
        access,
        accessFilter,
        packId,
        targetProduct,
        ...(event === "projects_engagement"
          ? { productSlug: PROJECTS_SLUG }
          : {}),
      };
    }
    case "buy_clicked":
    case "checkout_redirect_started":
    case "checkout_redirect_failed":
      return {
        event,
        ...publicProduct(input),
        page: checkoutPage(input.page),
        ...(event === "checkout_redirect_failed" ? { status: "error" } : {}),
      };
    case "checkout_success_viewed":
      return {
        event,
        ...publicProduct(input),
        page: "/checkout/success",
        status:
          status === "paid" ||
          status === "unpaid" ||
          status === "no_payment_required"
            ? status
            : null,
      };
    case "checkout_cancel_viewed":
      return { event, page: "/checkout/cancel" };
    case "claim_page_viewed":
      return {
        event,
        ...publicProduct(input),
        page: "/orders/claim",
        status:
          status === "ready" ||
          status === "unavailable" ||
          status === "missing_token"
            ? status
            : null,
      };
    case "recovery_page_viewed":
      return { event, page: "/orders/recover", status: "viewed" };
    default:
      return null;
  }
}

export function hasAnalyticsConsent() {
  return typeof window !== "undefined" && readPrivacyConsent() === "accepted";
}

export function trackMoneyPathEvent(event: MoneyPathEvent) {
  if (!hasAnalyticsConsent()) {
    return;
  }

  try {
    const payload = publicEvent(event);
    if (!payload) return;
    const targetWindow = window as DataLayerWindow;
    targetWindow.dataLayer = targetWindow.dataLayer ?? [];
    targetWindow.dataLayer.push(payload);
  } catch {
    // Analytics must never interrupt checkout or recovery flows.
  }
}
