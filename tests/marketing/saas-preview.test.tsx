import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Gallery from "@/app/[locale]/(site)/pages/page";
import Page from "@/app/[locale]/(site)/pages/[slug]/page";
import { CatalogMeasurement } from "@/components/analytics/catalog-measurement";
import { PagePreview } from "@/components/saas-pages/page-preview";
import { catalogEntries } from "@/lib/blocks/discovery";
import { catalogSurface } from "@/lib/blocks/measurement";
import { storePrivacyConsent } from "@/lib/privacy-consent";
import { pageHref, saasPages } from "@/lib/saas-pages";

vi.mock("@/lib/use-effective-theme", () => ({
  useEffectiveTheme: () => "light",
}));
vi.mock("@/components/marketing/blocks/block-source-explorer", () => ({
  BlockSourceExplorer: () => null,
}));
const browser = window as Window & { dataLayer?: Record<string, unknown>[] };
afterEach(() => {
  localStorage.clear();
  delete browser.dataLayer;
  window.history.replaceState(null, "", "/");
  vi.unstubAllEnvs();
});

function scenario(value: string) {
  fireEvent.change(screen.getByRole("combobox", { name: "Demo state" }), {
    target: { value },
  });
}
function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

it.each(saasPages)(
  "supports explicit states, recovery, local themes and reset on $slug",
  (page) => {
    const { container } = render(<PagePreview page={page} />);
    const workspace = container.querySelector("[data-page-preview]");
    const initial = workspace?.getAttribute("style");
    expect(
      screen.getByRole("navigation", { name: "Sample workspace" }),
    ).toBeInTheDocument();
    expect(container.querySelector('[aria-current="page"]')).toHaveAttribute(
      "href",
      pageHref(page),
    );
    for (const [state, action] of [
      ["loading", "Finish loading"],
      ["empty", "Load sample data"],
      ["error", "Try again"],
    ] as const) {
      scenario(state);
      if (state === "loading")
        expect(screen.getByText("Loading sample data…")).toBeVisible();
      if (state === "empty") expect(screen.getByText(page.empty)).toBeVisible();
      if (state === "error")
        expect(screen.getByText("Could not load this workspace")).toBeVisible();
      click(action);
      expect(screen.getByRole("combobox", { name: "Demo state" })).toHaveValue(
        "default",
      );
      expect(document.getElementById("page-workspace")).toHaveFocus();
    }
    if (page.id === "team") {
      scenario("denied");
      expect(screen.queryByRole("button", { name: "Invite" })).toBeNull();
      click("Simulate admin access");
      expect(screen.getByRole("button", { name: "Invite" })).toBeEnabled();
    }
    if (page.id === "billing") {
      scenario("failed");
      click("Retry payment");
      expect(
        screen.getByText("Simulated payment successful. Subscription active."),
      ).toBeVisible();
    }
    click("Mobile");
    fireEvent.click(screen.getByRole("radio", { name: "Dark" }));
    expect(workspace).toHaveAttribute("data-page-preview", "dark");
    const palette = screen.getByRole("combobox", { name: /Color palette/ });
    fireEvent.change(palette, { target: { value: "brand" } });
    fireEvent.change(screen.getByLabelText("Brand color"), {
      target: { value: "#6644ee" },
    });
    expect(screen.getByText("#6644ee")).toBeVisible();
    expect(document.documentElement).not.toHaveClass("dark");
    scenario("empty");
    click("Reset preview");
    expect(workspace).toHaveAttribute("style", initial);
    expect(palette).toHaveValue("monochrome");
    expect(screen.getByRole("button", { name: "Desktop" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(screen.getByRole("combobox", { name: "Demo state" })).toHaveValue(
      "default",
    );
    expect(screen.getByText("Preview reset.")).toBeVisible();
  },
);

it.each(saasPages)(
  "counts one consented activation per intent from $slug",
  async (page) => {
    vi.stubEnv(
      "NEXT_PUBLIC_STARTER_PRO_DEMO_URL",
      "https://preview.example/demo",
    );
    window.history.replaceState(null, "", "/fr/pages");
    const measurement = <CatalogMeasurement entries={catalogEntries} />;
    const view = render(
      <div onClick={(e) => e.preventDefault()}>
        {measurement}
        <Gallery />
      </div>,
    );
    const card = screen
      .getByRole("heading", { name: page.title })
      .closest("a")!;
    fireEvent.click(card);
    storePrivacyConsent("denied");
    fireEvent.click(card);
    expect(browser.dataLayer).toBeUndefined();
    storePrivacyConsent("accepted");
    fireEvent.click(card);
    const lead = page.blocks[0];
    expect(browser.dataLayer).toEqual([
      expect.objectContaining({
        event: "catalog_engagement",
        status: "entry",
        catalogSurface: "pages",
        entryId: page.slug,
        categoryId: lead.split("/")[0],
      }),
    ]);
    window.history.replaceState(
      null,
      "",
      `/fr${pageHref(page)}?secret=private#hidden`,
    );
    view.rerender(
      <div onClick={(e) => e.preventDefault()}>
        {measurement}
        {await Page({
          params: Promise.resolve({ locale: "fr", slug: page.slug }),
        })}
      </div>,
    );
    const block = within(
      view.container.querySelector<HTMLElement>("[data-catalog-id]")!,
    );
    for (const name of ["Documentation", "Preview"])
      fireEvent.click(block.getByRole("link", { name }));
    const code = block.getByRole("button", { name: "Code & ZIP" });
    fireEvent.click(code);
    fireEvent.click(code);
    fireEvent.click(screen.getByRole("link", { name: "Integration guide" }));
    const demo = screen.getByRole("link", { name: page.action });
    fireEvent.click(demo);
    scenario("error");
    expect(
      browser.dataLayer
        ?.slice(1)
        .map(({ event, status, entryId, catalogSurface }) => [
          event,
          status,
          entryId,
          catalogSurface,
        ]),
    ).toEqual([
      ...["entry", "demo", "code"].map((status) => [
        "catalog_engagement",
        status,
        lead,
        `page-${page.slug}`,
      ]),
      ["catalog_engagement", "guide", null, `page-${page.slug}`],
      [
        page.product === "projects"
          ? "projects_engagement"
          : "catalog_engagement",
        "demo",
        null,
        `page-${page.slug}`,
      ],
    ]);
    expect(JSON.stringify(browser.dataLayer)).not.toMatch(
      /private|hidden|secret|example|@|error|palette|Northstar/i,
    );
    expect(catalogSurface("/fr/pages/unknown")).toBeNull();
    storePrivacyConsent("denied");
    fireEvent.click(demo);
    fireEvent.click(block.getByRole("link", { name: "Preview" }));
    expect(browser.dataLayer).toHaveLength(6);
  },
);
