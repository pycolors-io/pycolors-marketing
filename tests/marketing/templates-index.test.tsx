import { existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import {
  afterAll,
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { axe } from "vitest-axe";

import TemplatesPage, {
  generateMetadata as getLocalizedMetadata0,
} from "../../app/[locale]/(site)/templates/page";
import { PRODUCT_DISPLAY } from "@/lib/products/public-catalog";
import { navigateToCheckout } from "@/lib/api/checkout-navigation";
import { trackMoneyPathEvent } from "@/lib/analytics";

const metadata = await getLocalizedMetadata0({
  params: Promise.resolve({ locale: "en" }),
});

vi.hoisted(() =>
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "https://api.example.com"),
);
vi.mock("@/lib/api/checkout-navigation", () => ({
  navigateToCheckout: vi.fn(),
}));
vi.mock("@/lib/analytics", () => ({ trackMoneyPathEvent: vi.fn() }));

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("fetch", vi.fn());
  window.history.replaceState(null, "", "/templates");
});
afterEach(() => {
  vi.unstubAllGlobals();
  window.history.replaceState(null, "", "/");
});
afterAll(() => vi.unstubAllEnvs());

describe("Templates discovery page", () => {
  it("preserves its canonical route, skip target, the available products", () => {
    render(<TemplatesPage />);
    expect(metadata.alternates?.canonical).toBe("/templates");
    expect(metadata.openGraph?.url).toBe("/templates");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveAccessibleName(
      "PyColors website templates",
    );
    expect(screen.getByRole("main")).toHaveAttribute("id", "content");
    expect(screen.getByRole("main")).toHaveAttribute("tabindex", "-1");
    expect(screen.getAllByRole("article")).toHaveLength(2);
    expect(
      screen.getByRole("article", { name: "NA-AI Landing" }),
    ).toBeVisible();
    expect(screen.getByText("2 templates available · 1 free")).toBeVisible();
    expect(screen.queryByText(/Coming soon/)).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("presents Kitebase as a free template with its page, live demo and docs, without a purchase", () => {
    render(<TemplatesPage />);
    const card = within(screen.getByRole("article", { name: "Kitebase" }));
    expect(
      card.getByText("Free Next.js template · Developer tools"),
    ).toBeVisible();
    expect(card.queryByRole("button")).toBeNull();
    expect(
      card.getByRole("link", { name: /View template details/ }),
    ).toHaveAttribute("href", "/templates/kitebase");
    expect(
      card.getByRole("link", { name: /Open Kitebase live demo/ }),
    ).toHaveAttribute("href", "https://kitebase.pycolors.io");
    expect(
      card.getByRole("link", { name: "Read the documentation" }),
    ).toHaveAttribute("href", "/docs/templates/kitebase");
    const picker = within(
      card.getByRole("group", { name: "Kitebase preview" }),
    );
    for (const mode of ["light", "dark"]) {
      const image = card.getByRole("img", {
        name: `Kitebase homepage in ${mode} mode`,
      });
      const control = picker.getByRole("radio", {
        name: new RegExp(mode, "i"),
      });
      expect(image.closest("figure")).toHaveAttribute(
        "id",
        control.getAttribute("aria-controls"),
      );
      const src = new URL(image.getAttribute("src")!, "http://localhost");
      const path = src.searchParams.get("url") ?? src.pathname;
      expect(path).toBe(`/templates/kitebase/landing-${mode}.webp`);
      expect(existsSync(resolve("public", path.slice(1)))).toBe(true);
    }
  });

  it("keeps catalog pricing, delivery scope and frontend limitations beside the offer", () => {
    render(<TemplatesPage />);
    const product = screen.getByRole("article", { name: "NA-AI Landing" });
    expect(
      within(product).getByText(PRODUCT_DISPLAY["na-ai-landing"].priceLabel),
    ).toBeVisible();
    expect(product).toHaveTextContent("One-time payment");
    expect(product).toHaveTextContent(
      "Full source ZIP and setup documentation.",
    );
    expect(product).toHaveTextContent(
      "Authentication, database, payment processing and form delivery require your own integrations.",
    );
    expect(
      within(product).getByRole("link", { name: "View template details" }),
    ).toHaveAttribute("href", "/templates/na-ai-landing");
    expect(
      within(product).getByRole("link", { name: "Read the license" }),
    ).toHaveAttribute("href", "/license");
  });

  it("connects the preview controls to the two distinct captures in the product card", () => {
    render(<TemplatesPage />);
    const card = within(screen.getByRole("article", { name: "NA-AI Landing" }));
    const pricingPreview = card.getByRole("link", {
      name: "NA-AI Landing pricing plans",
    });
    expect(pricingPreview).toHaveAttribute(
      "href",
      "https://na-ai.pycolors.io#pricing",
    );
    const thumbnail = pricingPreview.querySelector("img");
    expect(thumbnail).toBeInTheDocument();
    const source = new URL(thumbnail!.src, "http://localhost");
    expect(source.searchParams.get("url") ?? source.pathname).toBe(
      "/templates/na-ai/pricing-preview.webp",
    );
    const captures = card
      .getAllByRole("figure")
      .map((figure) => within(figure).getByRole("img"));
    expect(captures).toHaveLength(2);
    expect(card.queryByRole("tablist")).toBeNull();
    const picker = within(card.getByRole("group", { name: "Product preview" }));
    expect(picker.getByRole("radio", { name: "Light" })).toBeChecked();
    expect(picker.getByRole("radio", { name: "Dark" })).not.toBeChecked();
    for (const mode of ["light", "dark"]) {
      const image = card.getByRole("img", {
        name: `NA-AI Landing homepage in ${mode} mode`,
      });
      expect(image).toBeVisible();
      expect(captures).toContain(image);
      const control = picker.getByRole("radio", {
        name: new RegExp(mode, "i"),
      });
      expect(image.closest("figure")).toHaveAttribute(
        "id",
        control.getAttribute("aria-controls"),
      );
      const src = new URL(image.getAttribute("src")!, "http://localhost");
      const path = src.searchParams.get("url") ?? src.pathname;
      expect(path).toBe(`/templates/na-ai/landing-${mode}.webp`);
      expect(existsSync(resolve("public", path.slice(1)))).toBe(true);
    }
    fireEvent.click(picker.getByRole("radio", { name: "Dark" }));
    expect(picker.getByRole("radio", { name: "Dark" })).toBeChecked();
    expect(picker.getByRole("radio", { name: "Light" })).not.toBeChecked();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("links the hero to a focusable catalog containing the available product", () => {
    render(<TemplatesPage />);
    const browse = screen.getByRole("link", { name: "Explore the template" });
    expect(browse).toBeInstanceOf(HTMLAnchorElement);
    expect(browse).toHaveAttribute("href", "#templates");
    expect(browse.tabIndex).toBe(0);
    const catalog = document.getElementById("templates")!;
    expect(catalog).toHaveAttribute("tabindex", "-1");
    expect(catalog).toContainElement(
      screen.getByRole("article", { name: "NA-AI Landing" }),
    );
    catalog.focus();
    expect(catalog).toHaveFocus();
  });

  it("pairs each editable file with the matching section of the live template", () => {
    render(<TemplatesPage />);
    const map = within(
      screen.getByRole("figure", { name: "Where to edit each section" }),
    );
    for (const [file, name, anchor] of [
      ["hero.ts", "Hero", "hero"],
      ["features.ts", "Features", "features"],
      ["pricing.ts", "Pricing", "pricing"],
    ] as const) {
      const link = map.getByRole("link", { name });
      expect(link.closest("li")).toHaveTextContent(file);
      expect(link).toHaveAttribute(
        "href",
        `https://na-ai.pycolors.io#${anchor}`,
      );
    }
  });

  it("keeps valid internal destinations and an explicitly labelled external demo", () => {
    render(<TemplatesPage />);
    for (const row of document.querySelectorAll("main details"))
      fireEvent.click(row.querySelector("summary")!);
    for (const link of screen.getAllByRole("link")) {
      expect(link).toHaveAccessibleName();
      expect(link.querySelector("a,button")).toBeNull();
      const href = link.getAttribute("href")!;
      if (href.startsWith("#"))
        expect(document.getElementById(href.slice(1))).not.toBeNull();
      if (href.startsWith("/docs/")) {
        const doc = resolve("content", href.slice(1));
        expect(
          existsSync(`${doc}.mdx`) || existsSync(resolve(doc, "index.mdx")),
          href,
        ).toBe(true);
      } else if (href.startsWith("/"))
        expect(
          existsSync(resolve("app/[locale]/(site)", href.slice(1), "page.tsx")),
          href,
        ).toBe(true);
    }
    const demo = screen.getByRole("link", {
      name: "Open NA-AI live demo (opens in a new tab)",
    });
    expect(demo).toHaveAttribute("href", "https://na-ai.pycolors.io");
    expect(demo).toHaveAttribute("target", "_blank");
    expect(demo).toHaveAttribute("rel", "noreferrer noopener");
  });

  it("opens the shared FAQ independently with recovery, support and legal destinations", () => {
    render(<TemplatesPage />);
    const faq = screen.getByRole("region", { name: "Before you choose." });
    const rows = faq.querySelectorAll("details");
    expect(rows).toHaveLength(3);
    for (const row of rows) {
      expect(row.open).toBe(false);
      fireEvent.click(row.querySelector("summary")!);
      expect(row.open).toBe(true);
    }
    expect(faq).toHaveTextContent(
      "After payment is confirmed and delivery is processed",
    );
    for (const [name, href] of [
      ["Recover a purchase", "/orders/recover"],
      ["Get purchase support", "/orders/support"],
      ["Read the license", "/license"],
      ["Read purchase terms", "/terms"],
    ]) {
      expect(within(faq).getByRole("link", { name })).toHaveAttribute(
        "href",
        href,
      );
    }
    fireEvent.click(rows[0]!.querySelector("summary")!);
    expect(rows[0]!.open).toBe(false);
    expect(rows[1]!.open).toBe(true);
  });

  it("retains the real checkout payload and suppresses repeated purchase activations", async () => {
    let finish!: (response: Response) => void;
    vi.mocked(fetch).mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          finish = resolve;
        }),
    );
    render(<TemplatesPage />);
    const buttons = screen.getAllByRole("button", {
      name: "Buy NA-AI Landing",
    });
    expect(buttons).toHaveLength(1);
    const button = buttons[0]!;
    fireEvent.click(button);
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(button).toHaveTextContent("Opening checkout…");
    fireEvent.click(button);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch).toHaveBeenCalledWith(
      "https://api.example.com/api/v1/checkout",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productSlug: "na-ai-landing", locale: "en" }),
        signal: expect.any(AbortSignal),
      },
    );
    finish(
      new Response(
        JSON.stringify({
          url: "https://checkout.example.com/controlled-template",
        }),
        { status: 200 },
      ),
    );
    await waitFor(() =>
      expect(navigateToCheckout).toHaveBeenCalledExactlyOnceWith(
        "https://checkout.example.com/controlled-template",
      ),
    );
    expect(trackMoneyPathEvent).toHaveBeenCalledWith(
      expect.objectContaining({
        event: "checkout_redirect_started",
        productSlug: "na-ai-landing",
        page: "/templates",
      }),
    );
  });

  it("retains an actionable checkout failure state", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(
      new Error("Controlled network failure"),
    );
    render(<TemplatesPage />);
    fireEvent.click(screen.getByRole("button", { name: "Buy NA-AI Landing" }));
    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("Checkout could not be opened.");
    expect(
      within(alert).getByRole("link", { name: "Contact purchase support" }),
    ).toHaveAttribute("href", "/orders/support");
    expect(navigateToCheckout).not.toHaveBeenCalled();
  });

  it("has no automated accessibility violations with both previews or the expanded FAQ", async () => {
    const { container } = render(<TemplatesPage />);
    expect(await axe(container)).toHaveNoViolations();
    for (const row of container.querySelectorAll("details"))
      fireEvent.click(row.querySelector("summary")!);
    expect(await axe(container)).toHaveNoViolations();
  }, 15_000);
});
