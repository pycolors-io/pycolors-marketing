import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, expect, it } from "vitest";
import { CatalogMeasurement } from "@/components/analytics/catalog-measurement";
import { DocsCommercialLinks } from "@/components/analytics/docs-commercial-links";
import { trackProjects } from "@/components/ui-pro/projects-events";
import { storePrivacyConsent } from "@/lib/privacy-consent";
import { catalogEntries } from "@/lib/blocks/discovery";

const browser = window as Window & { dataLayer?: Record<string, unknown>[] };

function renderCatalog() {
  render(
    <div onClick={(event) => event.preventDefault()}>
      <CatalogMeasurement entries={catalogEntries} />
      <button data-catalog-action="category" data-catalog-category="data">
        Data
      </button>
      <a
        href="/fr/blocks?access=pro"
        data-catalog-action="filter"
        data-catalog-filter="pro"
      >
        Pro
      </a>
      <article data-catalog-id="projects-list">
        <a
          href="/fr/ui-pro/components/projects-list?token=sensitive#private"
          data-catalog-action="entry"
        >
          <span>Private project name</span>
        </a>
        <a href="/fr/docs/guides/projects" data-catalog-action="guide">
          Guide
        </a>
        <a
          href="/fr/ui-pro/projects"
          data-catalog-action="product"
          data-catalog-product="projects"
        >
          Pack
        </a>
        <button data-catalog-action="demo">Demo</button>
      </article>
      <article data-catalog-id="auth/sign-in">
        <button data-catalog-action="code">Code</button>
      </article>
      <a
        href="/fr/starters/pro"
        data-catalog-action="product"
        data-catalog-product="starter-pro"
      >
        Starter
      </a>
      <a
        href="/fr/templates"
        data-catalog-action="product"
        data-catalog-product="templates"
      >
        Template
      </a>
      <a href="/fr/contact" data-catalog-action="contact">
        Contact
      </a>
      <button data-catalog-action="category" data-catalog-category="private">
        Unknown category
      </button>
      <button data-catalog-action="filter" data-catalog-filter="private">
        Unknown filter
      </button>
      <button data-catalog-action="entry" data-catalog-id="private">
        Unknown entry
      </button>
      <button data-catalog-action="product" data-catalog-product="private">
        Unknown product
      </button>
      <a href="https://outside.example" data-catalog-action="contact">
        External
      </a>
      <input aria-label="Search projects" />
    </div>,
  );
}

afterEach(() => {
  cleanup();
  localStorage.clear();
  history.replaceState(null, "", "/");
  delete browser.dataLayer;
});

it("only emits explicit consented catalogue interactions, including after withdrawal", () => {
  history.replaceState(null, "", "/fr/blocks?search=sensitive");
  renderCatalog();
  for (const consent of [null, "denied", "accepted", "denied"] as const) {
    if (consent) storePrivacyConsent(consent);
    const previous = browser.dataLayer?.length ?? 0;
    fireEvent.click(screen.getByText("Private project name"));
    fireEvent.click(screen.getByText("Pro"));
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "sensitive" },
    });
    expect(browser.dataLayer?.length ?? 0).toBe(
      previous + (consent === "accepted" ? 2 : 0),
    );
  }
  expect(browser.dataLayer?.[0]).toEqual({
    event: "catalog_engagement",
    status: "entry",
    catalogSurface: "blocks",
    entryId: "projects-list",
    categoryId: "data",
    access: "pro",
    packId: "projects",
    accessFilter: null,
    targetProduct: null,
  });
  expect(browser.dataLayer?.[1]).toMatchObject({
    status: "filter",
    accessFilter: "pro",
    entryId: null,
    categoryId: null,
    access: null,
    packId: null,
  });
  expect(JSON.stringify(browser.dataLayer)).not.toMatch(
    /sensitive|Private project name|token=/,
  );
});

it("accepts only canonical categories, entries and product names without inspecting demo inputs", () => {
  storePrivacyConsent("accepted");
  renderCatalog();
  for (const name of [
    "Data",
    "Guide",
    "Pack",
    "Demo",
    "Code",
    "Starter",
    "Template",
    "Contact",
    "Unknown category",
    "Unknown filter",
    "Unknown entry",
    "Unknown product",
    "External",
  ])
    fireEvent.click(screen.getByText(name));
  expect(browser.dataLayer?.map((e) => e.status)).toEqual([
    "category",
    "guide",
    "product",
    "demo",
    "code",
    "product",
    "product",
    "contact",
  ]);
  expect(browser.dataLayer?.[4]).toMatchObject({
    entryId: "auth/sign-in",
    categoryId: "auth",
    access: "free",
    packId: null,
  });
  expect(
    browser.dataLayer
      ?.filter((e) => e.status === "product")
      .map((e) => e.targetProduct),
  ).toEqual(["projects", "starter-pro", "templates"]);
});

it("counts each activation once across overlapping Docs and catalogue listeners", () => {
  storePrivacyConsent("accepted");
  const page = "/docs/starter/upgrade?ref=private#section";
  render(
    <StrictMode>
      <div onClick={(event) => event.preventDefault()}>
        <DocsCommercialLinks page={page} locale="fr" />
        <CatalogMeasurement entries={catalogEntries} />
        <CatalogMeasurement entries={catalogEntries} />
        <DocsCommercialLinks page={page} locale="fr" />
        <a
          href="/fr/starters/pro"
          data-catalog-action="product"
          data-catalog-product="starter-pro"
        >
          <span>Starter</span>
        </a>
        <a href="/fr/tarifs?ref=private#section">Pricing</a>
      </div>
    </StrictMode>,
  );
  const starter = screen.getByText("Starter");
  fireEvent.click(starter, { detail: 1 });
  fireEvent.click(starter, { detail: 2 });
  fireEvent.doubleClick(starter);
  screen.getByText("Pricing").click();
  expect(browser.dataLayer).toEqual([
    expect.objectContaining({ event: "catalog_engagement", status: "product" }),
    expect.objectContaining({ event: "catalog_engagement", status: "product" }),
    {
      event: "docs_commercial_link_clicked",
      page: "/fr/docs/starter/upgrade",
      destination: "/fr/tarifs",
    },
  ]);
});

it("ignores disabled controls and non-Docs sources without suppressing a keyboard click", () => {
  storePrivacyConsent("accepted");
  render(
    <div onClick={(event) => event.preventDefault()}>
      <DocsCommercialLinks page="/orders/claim?token=private" locale="en" />
      <CatalogMeasurement entries={catalogEntries} />
      <a href="/pricing">Pricing</a>
      <button disabled data-catalog-action="demo">
        <span>Disabled</span>
      </button>
      <button aria-disabled="true" data-catalog-action="demo">
        Unavailable
      </button>
      <button data-catalog-action="demo">Preview</button>
    </div>,
  );
  for (const text of ["Pricing", "Disabled", "Unavailable"])
    fireEvent.click(screen.getByText(text));
  expect(browser.dataLayer).toBeUndefined();
  fireEvent.click(screen.getByText("Preview"), { detail: 0 });
  expect(browser.dataLayer).toEqual([
    expect.objectContaining({ event: "catalog_engagement", status: "demo" }),
  ]);
});

it("retains the Projects engagement contract and resolves only known composition IDs", () => {
  history.replaceState(
    null,
    "",
    "/fr/ui-pro/components/project-board?claim=secret",
  );
  trackProjects("code");
  expect(browser.dataLayer).toBeUndefined();
  storePrivacyConsent("accepted");
  trackProjects("code");
  trackProjects("demo", "projects-list");
  trackProjects("demo", "private project name");
  storePrivacyConsent("denied");
  trackProjects("contact");
  expect(browser.dataLayer).toHaveLength(3);
  expect(browser.dataLayer?.[0]).toMatchObject({
    event: "projects_engagement",
    status: "code",
    productSlug: "ui-pro-projects",
    catalogSurface: "composition-detail",
    packId: "projects",
    categoryId: "account",
    entryId: "project-board",
    access: "pro",
  });
  expect(browser.dataLayer?.[1]).toMatchObject({
    entryId: "projects-list",
    categoryId: "data",
  });
  expect(browser.dataLayer?.[2]).toMatchObject({
    entryId: null,
    categoryId: null,
  });
  expect(JSON.stringify(browser.dataLayer)).not.toMatch(
    /private project name|secret|claim=/,
  );
});
