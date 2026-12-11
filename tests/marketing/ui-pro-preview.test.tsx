import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import PricingPage from "@/app/[locale]/(site)/pricing/page";
import UiProPage from "@/app/[locale]/(site)/ui-pro/page";
import UiProLayout from "@/app/[locale]/(site)/ui-pro/layout";
import ProjectsPackPage from "@/app/[locale]/(site)/ui-pro/projects/page";
import ProjectsCompositionPage from "@/app/[locale]/(site)/ui-pro/components/[slug]/page";
import { stageProjectsClaim } from "@/components/ui-pro/projects-claim-transfer";
import { resetCheckoutAvailability } from "@/components/pricing/use-checkout-availability";
import { navigateToCheckout } from "@/lib/api/checkout-navigation";
import { projectsCompositions } from "@/lib/products/projects-catalog";
import { PROJECTS_SLUG } from "@/lib/products/projects-slug";

vi.unmock("@/components/pricing/use-checkout-availability");
vi.mock("@/lib/api/checkout-navigation", () => ({
  navigateToCheckout: vi.fn(),
}));

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  window.history.replaceState(null, "", "/");
  sessionStorage.clear();
});

it("introduces licensed Projects source and links to the preview and licence", async () => {
  vi.stubEnv("UI_PRO_PROJECTS_PREVIEW_ORIGIN", "");
  render(<UiProLayout>{await UiProPage()}</UiProLayout>);
  const main = within(screen.getByRole("main"));
  const hero = main.getByRole("region", { name: "PyColors UI Pro" });
  const heading = within(hero).getByRole("heading", {
    level: 1,
    name: "Projects — Project management UI kit for React",
  });
  expect(heading).toBeVisible();
  expect(heading.closest("[data-graphite-dark-hero]")).toBeInTheDocument();
  expect(within(hero).getByText("Pro")).toBeVisible();
  expect(
    within(hero).getByRole("link", { name: "Preview Projects" }),
  ).toHaveAttribute("href", "#preview");
  expect(
    within(hero).getByRole("link", { name: "View pricing and licence" }),
  ).toHaveAttribute("href", "/ui-pro/projects#projects-licence");
  expect(hero).toHaveTextContent(
    "Integrate a Kanban board, a project directory and a roadmap into your app with licensed React source code.",
  );
  expect(
    within(hero).getByRole("link", {
      name: `${projectsCompositions.length} compositions`,
    }),
  ).toHaveAttribute("href", "#components");
  const preview = within(hero).getByRole("region", {
    name: "Interactive demo",
  });
  expect(preview).toHaveAttribute("id", "preview");
  expect(preview.closest("[data-graphite-dark-hero]")).toBeNull();
  expect(within(preview).getByRole("img")).toHaveAccessibleName(
    /Projects Kanban/,
  );
  expect(within(preview).getByRole("status")).toHaveTextContent("unavailable");
  expect(within(preview).queryByText("Try the connected workflow")).toBeNull();
  const productNavigation = within(
    main.getByRole("navigation", { name: "On this page" }),
  );
  expect(
    productNavigation
      .getAllByRole("link")
      .map((link) => link.getAttribute("href")),
  ).toEqual(["#preview", "#components", "#code", "#integration"]);
  const integration = main.getByRole("region", {
    name: "Connect Projects to your React app",
  });
  expect(integration).toHaveAttribute("id", "integration");
  const example = within(integration)
    .getByText("Workspace with a server-paginated list")
    .closest("figure")!
    .querySelector("pre code")!;
  expect(example.querySelectorAll("span[style]").length).toBeGreaterThan(1);
  expect(example).toHaveTextContent("onUpdate={updateProject}");
  expect(example).toHaveTextContent(
    "pagination={{ query, pageSize, totalResults, onQueryChange }}",
  );
  expect(
    within(integration).getByRole("list", { name: "Pack environment" }),
  ).toHaveTextContent("React 19");
  expect(
    within(integration).getByRole("link", {
      name: "Read the Projects integration guide",
    }),
  ).toHaveAttribute("href", "/docs/guides/projects");
  expect(
    within(integration).getByRole("link", {
      name: "Inspect the public Data table Block",
    }),
  ).toHaveAttribute("href", "/docs/blocks/data/data-table");
  expect(
    main.getByRole("link", { name: "Discuss my project" }),
  ).toHaveAttribute("href", "/contact");
});

it("opens the pack preview on Kanban in the connected workspace", async () => {
  vi.stubEnv("UI_PRO_PROJECTS_PREVIEW_ORIGIN", "https://demo.example.com");
  window.history.replaceState(null, "", "/ui-pro/projects#preview");
  render(await ProjectsPackPage());
  const preview = screen.getByRole("region", {
    name: "Try the connected workspace",
  });
  expect(preview).toHaveAttribute("id", "preview");
  const frame = await within(preview).findByTitle("Interactive Projects demo");
  const url = new URL(frame.getAttribute("src")!);
  expect(url.searchParams.get("view")).toBe("board");
  expect(url.searchParams.has("component")).toBe(false);
  expect(preview).toHaveTextContent("then open Activity to see the change");
});

const checkoutSurfaces = [
  { surface: "pricing", route: "/pricing", page: PricingPage },
  {
    surface: "pack",
    route: "/ui-pro/projects",
    page: ProjectsPackPage,
  },
  { surface: "dialog", route: "/pricing", page: PricingPage },
] as const;

describe.each(checkoutSurfaces)(
  "Projects checkout in the $surface offer",
  ({ surface, route, page }) => {
    const api = "https://api.example.com";
    const availabilityUrl = `${api}/api/v1/checkout/availability`;
    const checkoutUrl = `${api}/api/v1/checkout`;
    const providerUrl =
      "https://checkout.stripe.com/c/pay/cs_test_projects_fixture";
    const sandboxNotice = "Stripe Sandbox · Test payment";

    beforeEach(() => {
      resetCheckoutAvailability();
      vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", api);
      window.history.replaceState(null, "", route);
    });

    async function renderOffer() {
      render(await page());
      if (surface === "pack") {
        const anchor = document.getElementById("projects-licence")!;
        const offer = within(anchor.parentElement!);
        expect(offer.getByText("€118.80").closest("p")).toHaveTextContent(
          "€118.80 including VAT in France",
        );
        expect(
          offer.getByText("€99 excluding tax · One-time payment"),
        ).toBeVisible();
        expect(
          offer.getByRole("link", { name: "I already purchased" }),
        ).toHaveAttribute("href", "/orders/recover");
        expect(
          offer.getByText(
            "One developer. Eligible updates are included for 12 months. You keep access to covered versions.",
          ),
        ).toBeVisible();
        return offer;
      }

      const card = within(document.getElementById("ui-pro-projects")!);
      if (surface === "pricing") {
        expect(card.getByText("€118.80").closest("p")).toHaveTextContent(
          "€118.80 including VAT in France",
        );
        expect(
          card.getByRole("link", { name: "View the Projects pack" }),
        ).toHaveAttribute("href", "/ui-pro/projects#projects-licence");
        return card;
      }

      fireEvent.click(card.getByRole("button", { name: "Get the code" }));
      const dialog = await screen.findByRole("dialog", {
        name: "Get the Projects source",
      });
      const offer = within(dialog);
      expect(dialog).toHaveTextContent("€118.80 including VAT in France");
      expect(dialog).toHaveTextContent("€99 excluding tax");
      expect(
        offer.getByRole("link", { name: "Explore the Projects pack" }),
      ).toHaveAttribute("href", "/ui-pro/projects");
      expect(
        offer.getByRole("link", { name: "I already purchased" }),
      ).toHaveAttribute("href", "/orders/recover");
      return offer;
    }

    it.each([
      ["live", { available: true, mode: "live" }],
      ["Sandbox", { available: true, mode: "sandbox" }],
    ])(
      "opens hosted checkout for the available %s offer",
      async (mode, product) => {
        const fetch = vi.fn(async (url: string, init?: RequestInit) => {
          if (url === availabilityUrl)
            return Response.json({
              ok: true,
              products: { [PROJECTS_SLUG]: product },
            });
          if (url !== checkoutUrl || init?.method !== "POST")
            throw new Error("Unexpected request");
          return Response.json({ url: providerUrl });
        });
        vi.stubGlobal("fetch", fetch);
        const offer = await renderOffer();
        const purchase = offer.getByRole("button", { name: "Buy Projects" });
        await waitFor(() => expect(purchase).toBeEnabled());
        if (mode === "Sandbox") {
          expect(offer.getByText(sandboxNotice)).toBeVisible();
        } else {
          expect(offer.queryByText(sandboxNotice)).toBeNull();
        }
        fireEvent.click(purchase);
        await waitFor(() =>
          expect(navigateToCheckout).toHaveBeenCalledExactlyOnceWith(
            providerUrl,
          ),
        );
        expect(
          fetch.mock.calls.map(([url, init]) => [url, init?.method ?? "GET"]),
        ).toEqual([
          [availabilityUrl, "GET"],
          [checkoutUrl, "POST"],
        ]);
        expect(JSON.parse(String(fetch.mock.calls[1]?.[1]?.body))).toEqual({
          productSlug: PROJECTS_SLUG,
          locale: "en",
        });
      },
    );

    it.each([
      ["omitted", () => Response.json({ ok: true, products: {} })],
      [
        "closed",
        () =>
          Response.json({
            ok: true,
            products: { [PROJECTS_SLUG]: { available: false } },
          }),
      ],
      ["HTTP error", () => Response.json({}, { status: 503 })],
      [
        "network error",
        () => {
          throw new Error("Network error");
        },
      ],
    ])(
      "keeps checkout disabled when availability is %s",
      async (_, readAvailability) => {
        const fetch = vi.fn(async () => readAvailability());
        vi.stubGlobal("fetch", fetch);
        const offer = await renderOffer();
        expect(
          await offer.findByText(
            "Projects purchases are currently unavailable.",
          ),
        ).toBeVisible();
        expect(
          offer.getByRole("button", { name: "Check checkout availability" }),
        ).toBeEnabled();
        const purchase = offer.getByRole("button", { name: "Buy Projects" });
        expect(purchase).toBeDisabled();
        fireEvent.click(purchase);
        expect(fetch).toHaveBeenCalledExactlyOnceWith(
          availabilityUrl,
          expect.objectContaining({ cache: "no-store" }),
        );
        expect(navigateToCheckout).not.toHaveBeenCalled();
      },
    );
  },
);

it("positions the Projects pack alongside the four related PyColors products", async () => {
  render(<UiProLayout>{await UiProPage()}</UiProLayout>);
  const section = within(
    screen.getByRole("region", { name: "Where UI Pro fits in PyColors." }),
  );
  const pack = within(section.getByRole("article"));
  expect(pack.getByRole("heading", { name: "Projects pack" })).toBeVisible();
  expect(
    pack.getByText(
      new RegExp(`${projectsCompositions.length} React compositions`),
    ),
  ).toBeVisible();
  expect(
    pack.getByRole("link", { name: "Explore the Projects pack" }),
  ).toHaveAttribute("href", "/ui-pro/projects");
  const choices = within(section.getByRole("list"));
  expect(choices.getAllByRole("link")).toHaveLength(4);
  for (const [name, href] of [
    ["PyColors UI", "/ui"],
    ["Blocks", "/blocks"],
    ["Starter Pro", "/starters/pro"],
    ["Templates", "/templates"],
  ] as const) {
    const link = choices.getByRole("link", { name });
    expect(link).toHaveAttribute("href", href);
    expect(link).toHaveAccessibleDescription(/\S/);
  }
});

it.each([
  ["projects-list", null, "project-board"],
  ["project-board", "projects-list", "project-roadmap"],
  ["project-activity", "project-allocation", null],
] as const)(
  "follows the displayed catalogue order from %s",
  async (slug, previous, next) => {
    const page = await ProjectsCompositionPage({
      params: Promise.resolve({ locale: "en", slug }),
    });
    render(page);
    const pager = screen.getByRole("navigation", {
      name: "Projects pack compositions",
    });
    expect(
      pager.querySelector("[rel=prev]")?.getAttribute("href") ?? null,
    ).toBe(previous && `/ui-pro/components/${previous}`);
    expect(
      pager.querySelector("[rel=next]")?.getAttribute("href") ?? null,
    ).toBe(next && `/ui-pro/components/${next}`);
  },
);

it.each([
  ["pack", ProjectsPackPage],
  [
    "composition",
    () =>
      ProjectsCompositionPage({
        params: Promise.resolve({ locale: "en", slug: "project-board" }),
      }),
  ],
] as const)("labels the %s hero as Pro", async (_, page) => {
  render(await page());
  const hero = screen.getByRole("heading", { level: 1 }).closest("section")!;
  expect(within(hero).getByText("Pro")).toBeVisible();
});

it("links each use category to its visible compositions and counts its cards", async () => {
  const expected = [
    {
      id: "project-organization",
      title: "Project organization",
      entries: [
        ["projects-list", "Project directory"],
        ["project-board", "Project board"],
        ["project-roadmap", "Project roadmap"],
        ["project-views", "Saved views"],
      ],
    },
    {
      id: "details-and-forms",
      title: "Details and forms",
      entries: [
        ["project-details", "Project details"],
        ["project-editor", "Project editor"],
      ],
    },
    {
      id: "tracking-and-activity",
      title: "Tracking and activity",
      entries: [
        ["project-overview", "Projects overview"],
        ["project-allocation", "Project allocation matrix"],
        ["project-activity", "Project activity"],
      ],
    },
  ] as const;
  render(<UiProLayout>{await UiProPage()}</UiProLayout>);
  const gallery = within(
    screen.getByRole("region", { name: "Projects pack compositions" }),
  );
  const nav = within(
    gallery.getByRole("navigation", { name: "Browse by use" }),
  );
  expect(
    gallery.getByRole("link", { name: "Browse Free and Pro Blocks" }),
  ).toHaveAttribute("href", "/blocks#block-catalog");
  expect(
    nav.getAllByRole("link").map((link) => link.getAttribute("href")),
  ).toEqual(
    expected.flatMap(({ id, entries }) => [
      `#category-${id}`,
      ...entries.map(([slug]) => `#${slug}`),
    ]),
  );
  for (const { id, title, entries } of expected) {
    const group = gallery.getByRole("region", { name: new RegExp(title) });
    const heading = within(group).getByRole("heading", {
      name: new RegExp(title),
      level: 3,
    });
    expect(heading).toBeVisible();
    expect(heading).toHaveAttribute("id", `category-${id}`);
    expect(heading).toHaveAttribute("tabindex", "-1");
    const cards = within(group).getAllByRole("figure");
    const jump = nav.getByRole("link", { name: new RegExp(title) });
    expect(within(jump).getByText(String(cards.length))).toBeVisible();
    expect(
      within(group).getByText(`${cards.length} compositions`),
    ).toBeVisible();
    expect(cards.map((card) => card.id)).toEqual(entries.map(([slug]) => slug));
    for (const [index, [slug, name]] of entries.entries()) {
      const card = within(cards[index]!);
      expect(card.getByText("Projects pack")).toBeVisible();
      expect(card.getByText("Pro")).toBeVisible();
      expect(cards[index]).toHaveAccessibleName(name);
      expect(cards[index]).toHaveAccessibleDescription("Pro Projects pack");
      expect(cards[index]).toHaveAttribute("tabindex", "-1");
      expect(
        card.queryByText(/^(Pack view|Workspace component|Application block)$/),
      ).toBeNull();
      const link = within(
        card.getByRole("heading", { name, level: 4 }),
      ).getByRole("link", { name });
      expect(link).toBeVisible();
      expect(link).toHaveAttribute("href", `/ui-pro/components/${slug}`);
      const help = card.getByText("How it works").closest("summary")!;
      fireEvent.click(help);
      expect(help.parentElement).toHaveAttribute("open");
      const entry = projectsCompositions.find((item) => item.file === slug)!;
      expect(card.getByText(entry.interactions)).toBeVisible();
      expect(card.getByRole("img")).toHaveAccessibleName();
      expect(card.getByRole("button", { name: "Get the code" })).toBeVisible();
    }
  }
  expect(gallery.getAllByRole("figure")).toHaveLength(
    projectsCompositions.length,
  );
});

it("links each fallback image to its composition when there is no demo origin", async () => {
  render(<UiProLayout>{await UiProPage()}</UiProLayout>);
  const gallery = screen.getByRole("region", {
    name: "Projects pack compositions",
  });
  for (const entry of projectsCompositions) {
    const title = within(gallery).getByRole("heading", {
      name: entry.title,
      level: 4,
    });
    const titleLink = within(title).getByRole("link");
    const card = within(title.closest("figure")!);
    const preview = card;
    expect(
      card.getByText("The interactive preview is unavailable."),
    ).toBeVisible();
    const expected = entry.cardPreview ?? entry;
    const image = preview.getByRole("img", {
      name: entry.cardPreview?.alt ?? entry.alt,
    });
    expect(image).toHaveAttribute(
      "src",
      `/images/ui-pro/${expected.file}.webp`,
    );
    expect(image).toHaveAttribute("width", String(expected.width));
    expect(image).toHaveAttribute("height", String(expected.height));
    expect(image).toHaveAttribute("loading", "lazy");
    const imageLink = image.closest("a");
    expect(imageLink).toHaveAttribute("href", titleLink.getAttribute("href"));
    expect(imageLink).toHaveAccessibleName();
    expect(imageLink).toHaveAttribute("tabindex", "-1");
    expect(titleLink.tabIndex).toBe(0);
    if (entry.file === "projects-list") {
      const source = image.closest("picture")?.querySelector("source");
      expect(source).toHaveAttribute(
        "srcset",
        "/images/ui-pro/projects-list-card-mobile.webp",
      );
      expect(source).toHaveAttribute(
        "media",
        expect.stringContaining("max-width"),
      );
      expect(source).toHaveAttribute(
        "width",
        String(entry.cardPreview?.mobile?.width),
      );
      expect(source).toHaveAttribute(
        "height",
        String(entry.cardPreview?.mobile?.height),
      );
    }
  }
});

it("offers recovery in the catalogue code dialog without requesting source as a visitor", async () => {
  const api = "https://api.example.com";
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", api);
  resetCheckoutAvailability();
  const transport = vi.fn(async () =>
    Response.json({
      ok: true,
      products: { [PROJECTS_SLUG]: { available: false } },
    }),
  );
  vi.stubGlobal("fetch", transport);
  render(<UiProLayout>{await UiProPage()}</UiProLayout>);
  const card = within(document.getElementById("project-editor")!);
  fireEvent.click(card.getByRole("button", { name: "Get the code" }));
  const panel = screen.getByRole("dialog", { name: "Get the Projects source" });
  const dialog = within(panel);
  expect(panel).toHaveTextContent("€99 excluding tax");
  expect(
    dialog.getByRole("link", { name: "Explore the Projects pack" }),
  ).toHaveAttribute("href", "/ui-pro/projects");
  expect(
    dialog.getByRole("link", { name: "I already purchased" }),
  ).toHaveAttribute("href", "/orders/recover");
  expect(
    await dialog.findByText("Projects purchases are currently unavailable."),
  ).toBeVisible();
  expect(transport).toHaveBeenCalledExactlyOnceWith(
    `${api}/api/v1/checkout/availability`,
    expect.objectContaining({ cache: "no-store" }),
  );
});

it("opens the matching component only after verifying the recovered Projects claim", async () => {
  vi.stubEnv("NEXT_PUBLIC_API_BASE_URL", "http://localhost:4295");
  const token = "b".repeat(64);
  const revision = "f".repeat(64);
  const version = "0.2.0";
  const path = "src/project-editor.tsx";
  const transport = vi.fn(async (url: URL, init: RequestInit) => {
    expect(init).toMatchObject({
      headers: { Authorization: "Bearer " + token },
      cache: "no-store",
    });
    const file = url.searchParams.get("file");
    if (!file)
      return Response.json({
        versions: [
          {
            version,
            revision,
            releasedAt: "2026-03-01T10:00:00.000Z",
            files: ["README.md", path],
          },
        ],
        updatesUntil: "2027-03-01T10:00:00.000Z",
      });
    expect(url.searchParams.get("revision")).toBe(revision);
    return Response.json({
      path: file,
      version,
      revision,
      content:
        file === path ? "Purchased editor fixture" : "Purchased guide fixture",
    });
  });
  vi.stubGlobal("fetch", transport);
  stageProjectsClaim(token);
  window.history.replaceState(null, "", "/#code");
  render(<UiProLayout>{await UiProPage()}</UiProLayout>);
  const card = within(document.getElementById("project-editor")!);
  expect(card.queryByText("Purchased editor fixture")).toBeNull();
  expect(screen.queryByRole("dialog")).toBeNull();
  fireEvent.click(card.getByRole("button", { name: "Get the code" }));
  const panel = within(screen.getByRole("dialog"));
  expect(await panel.findByText("Purchased editor fixture")).toBeVisible();
  expect(panel.getByRole("button", { name: "Copy file" })).toBeVisible();
  expect(panel.queryByRole("button", { name: "Buy Projects" })).toBeNull();
  expect(panel.queryByText("Purchased guide fixture")).toBeNull();
  fireEvent.click(panel.getByRole("button", { name: "Close" }));
  const otherCard = within(document.getElementById("project-views")!);
  fireEvent.click(otherCard.getByRole("button", { name: "Get the code" }));
  expect(
    await within(screen.getByRole("dialog")).findByText(
      "This file is unavailable in your eligible versions.",
    ),
  ).toBeVisible();
  expect(
    transport.mock.calls.some(
      ([url]) => url.searchParams.get("file") === "src/project-views.tsx",
    ),
  ).toBe(false);
  expect(card.queryByText("Purchased editor fixture")).toBeNull();
});

it("starts the board in the hero and loads each isolated composition without an activation click", async () => {
  vi.stubEnv("UI_PRO_PROJECTS_PREVIEW_ORIGIN", "https://demo.example.com");
  window.history.replaceState(null, "", "/ui-pro#components");
  render(<UiProLayout>{await UiProPage()}</UiProLayout>);
  const hero = within(screen.getByRole("region", { name: "PyColors UI Pro" }));
  expect(
    hero.getByRole("link", { name: "Try the Projects demo" }),
  ).toHaveAttribute("href", "#preview");
  const board = await hero.findByTitle("Interactive Projects demo");
  expect(board).toHaveAttribute("loading", "eager");
  expect(new URL(board.getAttribute("src")!).searchParams.get("view")).toBe(
    "board",
  );
  const tour = hero.getByText("Try the connected workflow").closest("details")!;
  fireEvent.click(within(tour).getByText("Try the connected workflow"));
  expect(tour).toHaveAttribute("open");
  expect(within(tour).getAllByRole("listitem")).toHaveLength(3);
  expect(within(tour).getByText(/Reloading this workspace/)).toBeVisible();
  const gallery = within(
    screen.getByRole("region", { name: "Projects pack compositions" }),
  );
  for (const entry of projectsCompositions) {
    const frame = await gallery.findByTitle(
      `Interactive preview: ${entry.title}`,
    );
    const url = new URL(frame.getAttribute("src")!);
    expect(url.origin).toBe("https://demo.example.com");
    expect(url.searchParams.get("component")).toBe(
      entry.view ? null : entry.file,
    );
    expect(url.searchParams.get("view")).toBe(entry.view ?? null);
    const opensDialog =
      entry.file === "project-details" || entry.file === "project-editor";
    expect(frame).toHaveAttribute("loading", opensDialog ? "eager" : "lazy");
    expect(frame).toHaveAttribute("referrerpolicy", "no-referrer");
    expect(frame).toHaveAttribute(
      "sandbox",
      "allow-scripts allow-same-origin allow-forms",
    );
  }
  expect(gallery.queryByRole("img")).toBeNull();
  const editor = gallery.getByTitle("Interactive preview: Project editor");
  const card = within(document.getElementById("project-editor")!);
  fireEvent.click(card.getByRole("button", { name: "Get the code" }));
  const dialog = within(screen.getByRole("dialog"));
  expect(dialog.getByText("Get the Projects source")).toBeVisible();
  fireEvent.click(dialog.getByRole("button", { name: "Back to preview" }));
  expect(gallery.getByTitle("Interactive preview: Project editor")).toBe(
    editor,
  );
  expect(window.location.hash).toBe("#components");
  expect(document.querySelectorAll('[id="code"]')).toHaveLength(1);
});
