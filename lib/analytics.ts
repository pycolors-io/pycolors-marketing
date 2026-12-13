import {
  type AnalyticsEvent,
  type AnalyticsPayload,
  type BlockZipEvent,
  type CheckoutAction,
  blockZipMeasurementApproved,
  catalogActions,
  catalogFilters,
  catalogProducts,
  claimStatuses,
  docsDestinations,
  isAllowed,
  paymentStatuses,
  projectsActions,
  publicProduct,
  pythonActions,
} from "./analytics-contract";
import {
  blockZipSurface,
  isBlockId,
  isCatalogSurface,
  isCategoryId,
  isEntryId,
  isProjectId,
  isPricingPath,
  matchesCatalogEntry,
  projectCategories,
} from "./blocks/measurement";
import { publicDocsPaths } from "./analytics-docs";
import { PROJECTS_SLUG } from "./products/projects-slug";
import { readPrivacyConsent } from "./privacy-consent";

export type {
  AnalyticsEvent,
  PythonDownloadStatus,
} from "./analytics-contract";

function publicPath(page: unknown) {
  if (typeof page !== "string" || !page.startsWith("/")) return null;
  const path = page.split(/[?#]/, 1)[0];
  if (!path || path.includes("//")) return null;
  return path.replace(/\/$/, "") || "/";
}

function withoutLocale(path: string) {
  return path.replace(/^\/(?:fr|en)(?=\/|$)/, "") || "/";
}

export function publicDocsPath(page: unknown) {
  const path = publicPath(page);
  if (!path) return null;
  const route = withoutLocale(path);
  if (!publicDocsPaths.has(route)) return null;
  return path.startsWith("/fr/") ? path : route;
}

const checkoutPages = new Set([
  "/",
  "/blog",
  "/compare/build-vs-buy",
  "/guides",
  "/orders/claim",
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
  ...Object.keys(projectCategories).map((file) => "/ui-pro/components/" + file),
]);

function checkoutPage(page: unknown) {
  const path = publicPath(page);
  if (!path) return undefined;
  if (isPricingPath(path)) return path;
  const route = withoutLocale(path);
  return checkoutPages.has(route) || publicDocsPaths.has(route)
    ? path
    : undefined;
}

type CatalogEvent = Extract<AnalyticsEvent, { event: "catalog_engagement" }>;

function validCatalogDimensions({
  status,
  catalogSurface,
  entryId,
  categoryId,
  access,
  accessFilter,
  packId,
  targetProduct,
}: CatalogEvent) {
  if (!isAllowed(catalogActions, status) || !isCatalogSurface(catalogSurface))
    return false;

  // A Code action here is a free Block. Projects owns its own Code action.
  if (status === "code" && !isBlockId(entryId)) return false;
  if (status === "filter") {
    if (!isAllowed(catalogFilters, accessFilter)) return false;
  } else if (accessFilter !== null) return false;

  // Hosted Starter demos and the Projects dialog have no catalogue card.
  if (status === "demo" && targetProduct !== null)
    return (
      targetProduct === "starter-pro" &&
      access === "pro" &&
      packId === null &&
      entryId === null &&
      categoryId === null
    );
  if (status === "product") {
    if (!isAllowed(catalogProducts, targetProduct)) return false;
  } else if (targetProduct !== null) return false;

  if (entryId !== null) {
    return (
      status !== "category" &&
      status !== "filter" &&
      isEntryId(entryId) &&
      matchesCatalogEntry(entryId, categoryId, access, packId)
    );
  }
  if (status === "entry" || access !== null) return false;
  if (
    packId !== null &&
    !(targetProduct === "projects" && packId === "projects")
  )
    return false;
  return status === "category" ? isCategoryId(categoryId) : categoryId === null;
}

function publicEvent(input: AnalyticsEvent): AnalyticsPayload | null {
  const { event } = input;
  switch (event) {
    case "block_zip_exposed":
    case "block_zip_requested": {
      if (!blockZipMeasurementApproved || typeof window === "undefined")
        return null;
      const { entryId, catalogSurface } = input;
      if (!isBlockId(entryId)) return null;
      const surface = blockZipSurface(window.location.pathname, entryId);
      if (!surface || surface !== catalogSurface) return null;
      const message: BlockZipEvent = { event, entryId, catalogSurface };
      return message;
    }
    case "catalog_engagement": {
      const {
        status,
        catalogSurface,
        entryId,
        categoryId,
        access,
        accessFilter,
        packId,
        targetProduct,
      } = input;
      const message = {
        event,
        status,
        catalogSurface,
        entryId,
        categoryId,
        access,
        accessFilter,
        packId,
        targetProduct,
      } satisfies CatalogEvent;
      return validCatalogDimensions(message) ? message : null;
    }
    case "projects_engagement": {
      const {
        status,
        catalogSurface,
        entryId,
        categoryId,
        access,
        packId,
        accessFilter,
        targetProduct,
        productSlug,
      } = input;
      if (
        !isAllowed(projectsActions, status) ||
        !isCatalogSurface(catalogSurface) ||
        productSlug !== PROJECTS_SLUG ||
        access !== "pro" ||
        packId !== "projects" ||
        accessFilter !== null ||
        targetProduct !== null
      )
        return null;
      if (
        entryId === null
          ? categoryId !== null
          : !isProjectId(entryId) || projectCategories[entryId] !== categoryId
      )
        return null;
      return {
        event,
        status,
        catalogSurface,
        entryId,
        categoryId,
        access,
        packId,
        accessFilter,
        targetProduct,
        productSlug,
      };
    }
    case "python_engagement": {
      const { status } = input;
      return isAllowed(pythonActions, status) ? { event, status } : null;
    }
    case "docs_commercial_link_clicked": {
      const page = publicDocsPath(input.page);
      const { destination } = input;
      if (
        !page ||
        !isAllowed(
          docsDestinations[page.startsWith("/fr/") ? "fr" : "en"],
          destination,
        )
      )
        return null;
      return { event, page, destination };
    }
    case "buy_clicked":
    case "checkout_redirect_started":
    case "checkout_redirect_failed": {
      const page = checkoutPage(input.page);
      const action: CheckoutAction =
        event === "checkout_redirect_failed"
          ? { event, status: "error" }
          : { event };
      return {
        ...action,
        ...publicProduct(input.productSlug, input.productName),
        ...(page ? { page } : {}),
      };
    }
    case "checkout_success_viewed": {
      const { status } = input;
      return {
        event,
        ...publicProduct(input.productSlug, input.productName),
        page: "/checkout/success",
        status: isAllowed(paymentStatuses, status) ? status : null,
      };
    }
    case "checkout_cancel_viewed":
      return { event, page: "/checkout/cancel" };
    case "claim_page_viewed": {
      const { status, productSlug, productName } = input;
      const view = {
        event,
        page: "/orders/claim",
        status: isAllowed(claimStatuses, status) ? status : null,
      } as const;
      return productSlug === undefined && productName === undefined
        ? view
        : { ...view, ...publicProduct(productSlug, productName) };
    }
    case "recovery_page_viewed":
      return { event, page: "/orders/recover", status: "viewed" };
    default:
      // Reject unknown names at runtime. New union members must be handled above.
      input satisfies never;
      return null;
  }
}

type DataLayerWindow = Window & {
  dataLayer?: AnalyticsPayload[];
};

export function hasAnalyticsConsent() {
  return typeof window !== "undefined" && readPrivacyConsent() === "accepted";
}

export function trackMoneyPathEvent(event: AnalyticsEvent) {
  try {
    if (!event || typeof event !== "object" || Array.isArray(event)) return;
    const payload = publicEvent(event);
    if (!payload || !hasAnalyticsConsent()) return;
    const targetWindow = window as DataLayerWindow;
    targetWindow.dataLayer = targetWindow.dataLayer ?? [];
    targetWindow.dataLayer.push(payload);
  } catch {
    // Invalid inputs and unavailable telemetry must never interrupt the product.
  }
}
