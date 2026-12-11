import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import UiComponentsPage from "@/app/[locale]/(site)/ui/components/page";
import { uiComponentGroups } from "@/lib/docs/ui-component-groups";

beforeEach(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
afterEach(() => vi.unstubAllGlobals());

it("leads with the live catalog and keeps the package installation shortcut", async () => {
  render(await UiComponentsPage());
  const catalog = screen.getByRole("region", { name: "UI Components" });
  const nav = within(screen.getByRole("navigation", { name: "On this page" }));
  const firstAction = nav.getAllByRole("link")[0];
  expect(firstAction).toHaveAccessibleName("Browse components");
  expect(firstAction).toHaveAttribute("href", `#${catalog.id}`);
  const total = within(catalog)
    .getAllByRole("link")
    .filter((link) => link.closest("h3")).length;
  expect(
    screen.getByText(
      `Search ${total} public React components across ${uiComponentGroups.length} categories, try live previews, and find code examples in the documentation.`,
    ),
  ).toBeVisible();
  const facts = screen.getByText("Preview environment").closest("dl")!;
  const technologies = within(facts)
    .getAllByRole("listitem")
    .map((item) => item.textContent);
  expect(technologies).toEqual([
    expect.stringMatching(/^React \d+$/),
    expect.stringMatching(/^Next\.js \d+$/),
    expect.stringMatching(/^Tailwind CSS v\d+$/),
    expect.stringMatching(/^TypeScript \d+$/),
  ]);
  const time = within(facts).getByRole("time");
  expect(time).toHaveAttribute(
    "datetime",
    expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
  );
  expect(time).toHaveTextContent(
    new Intl.DateTimeFormat("en", {
      dateStyle: "long",
      timeZone: "UTC",
    }).format(new Date(time.getAttribute("datetime")!)),
  );
  const install = screen.getByRole("region", { name: "Install PyColors UI" });
  const target = within(install).getByRole("heading", { level: 2 });
  expect(
    screen.getByRole("link", { name: "Install @pycolors/ui" }),
  ).toHaveAttribute("href", `#${target.id}`);
  expect(
    within(install).getByText("pnpm add @pycolors/ui @pycolors/tokens"),
  ).toBeVisible();
  expect(
    within(install).getByRole("link", { name: "Installation guide" }),
  ).toHaveAttribute("href", "/docs/ui/installation");
});

it("links each public component to its guide and renders its specimen", async () => {
  render(await UiComponentsPage());
  expect(
    screen.getByRole("heading", { name: "React component catalog", level: 1 }),
  ).toBeVisible();
  const expected = uiComponentGroups.flatMap((group) =>
    group.components.map(([, slug]) => `/docs/ui/${slug}`),
  );
  const cards = within(
    screen.getByRole("region", { name: "UI Components" }),
  ).getAllByRole("heading", { level: 3 });
  expect(
    cards.flatMap((heading) =>
      within(heading)
        .queryAllByRole("link")
        .map((link) => link.getAttribute("href")),
    ),
  ).toEqual(expected);
  expect(new Set(expected).size).toBe(expected.length);
  const pin = screen.getByRole("button", { name: "Pin project" });
  expect(pin.closest(".pycolors-product-preview")).not.toBeNull();
  expect(
    screen.getByRole("searchbox").closest(".pycolors-product-preview"),
  ).toBeNull();
  fireEvent.click(pin);
  expect(pin).toHaveAttribute("aria-pressed", "true");
});

it("links the three licensed workspace components to their demos outside the public search", async () => {
  render(await UiComponentsPage());
  const section = screen.getByRole("region", { name: "Projects components" });
  const nav = within(screen.getByRole("navigation", { name: "On this page" }));
  expect(nav.queryByRole("link", { name: "Projects components" })).toBeNull();
  const catalog = screen.getByRole("region", { name: "UI Components" });
  expect(
    catalog.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "nonexistent" },
  });
  expect(
    screen.getByRole("heading", { name: "No matching components" }),
  ).toBeVisible();
  const projects = within(section);
  expect(section.querySelector("img, picture")).toBeNull();
  expect(projects.getByText("Source licence")).toBeVisible();
  expect(projects.getByText("Pro")).toBeVisible();
  expect(
    projects.getByRole("link", { name: "Explore the Projects pack" }),
  ).toHaveAttribute("href", "/ui-pro/projects");
  const cards = within(projects.getByRole("list"));
  expect(cards.getAllByRole("link")).toHaveLength(3);
  for (const [title, slug] of [
    ["Project details", "project-details"],
    ["Project editor", "project-editor"],
    ["Saved views", "project-views"],
  ] as const) {
    const link = cards.getByRole("link", { name: title });
    expect(link).toHaveAttribute("href", `/ui-pro/components/${slug}#preview`);
    expect(link).toHaveAccessibleDescription(/\S/);
  }
});

it("keeps decision guides, working examples and integration answers reachable beyond the catalog filters", async () => {
  render(await UiComponentsPage());
  fireEvent.change(screen.getByRole("searchbox"), {
    target: { value: "nonexistent" },
  });
  const guide = screen.getByRole("region", {
    name: "Which component fits the task?",
  });
  const nav = within(screen.getByRole("navigation", { name: "On this page" }));
  expect(nav.getByRole("link", { name: "Selection guide" })).toHaveAttribute(
    "href",
    `#${guide.getAttribute("aria-labelledby")}`,
  );
  const catalog = screen.getByRole("region", { name: "UI Components" });
  expect(
    within(guide).getByRole("link", { name: "Back to previews" }),
  ).toHaveAttribute("href", `#${catalog.id}`);
  expect(catalog).toHaveAttribute("tabindex", "-1");
  expect(within(catalog).getByRole("searchbox")).toHaveValue("nonexistent");
  expect(
    within(guide)
      .getAllByRole("definition")
      .flatMap((decision) => within(decision).getAllByRole("link"))
      .map((link) => link.getAttribute("href")),
  ).toEqual(
    ["dialog", "sheet", "alert", "toast", "table", "card"].map(
      (slug) => `/docs/ui/${slug}`,
    ),
  );
  const install = within(
    screen.getByRole("region", { name: "Install PyColors UI" }),
  );
  expect(
    install.getByText("app/globals.css").closest("figure"),
  ).toHaveTextContent('@source "../node_modules/@pycolors/ui/dist";');
  const example = install
    .getByText("NoResults.tsx")
    .closest("figure")!
    .querySelector("pre code")!;
  expect(example.querySelectorAll("span[style]").length).toBeGreaterThan(1);
  expect(example.textContent).toContain(
    'import { EmptyState } from "@pycolors/ui";\n\nexport function NoResults()',
  );
  const faqRegion = screen.getByRole("region", {
    name: "Using PyColors UI in your app",
  });
  expect(nav.getByRole("link", { name: "FAQ" })).toHaveAttribute(
    "href",
    `#${faqRegion.id}`,
  );
  expect(faqRegion).toHaveAttribute("tabindex", "-1");
  const faq = within(faqRegion);
  const question = faq
    .getByText("When should I start with a Block?")
    .closest("summary")!;
  fireEvent.click(question);
  expect(question.parentElement).toHaveAttribute("open");
  expect(faq.getByRole("link", { name: "Explore Blocks" })).toHaveAttribute(
    "href",
    "/blocks",
  );
});

it("combines category and name filters, then restores every result and keyboard focus", async () => {
  render(await UiComponentsPage());
  const search = screen.getByRole("searchbox", { name: "Search components" });
  const filter = screen.getByRole("combobox", { name: "Category" });
  fireEvent.change(filter, { target: { value: "forms-actions" } });
  fireEvent.change(search, { target: { value: "password input" } });
  expect(
    within(
      screen.getByRole("region", { name: "Forms & actions" }),
    ).getAllByRole("heading", { level: 3 }),
  ).toHaveLength(1);
  expect(screen.getByRole("link", { name: "PasswordInput" })).toHaveAttribute(
    "href",
    "/docs/ui/password-input",
  );
  expect(
    within(screen.getByRole("search")).getByRole("status"),
  ).toHaveTextContent("1 component");
  fireEvent.change(filter, { target: { value: "layout-navigation" } });
  expect(
    screen.getByRole("heading", { name: "No matching components" }),
  ).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Reset filters" }));
  expect(search).toHaveFocus();
  expect(search).toHaveValue("");
  expect(filter).toHaveValue("");
  for (const group of uiComponentGroups) {
    expect(screen.getByRole("region", { name: group.title })).toBeVisible();
  }
});

it("keeps the active category and match count in sync between both filter layouts", async () => {
  render(await UiComponentsPage());
  const rail = within(screen.getByRole("group", { name: "Categories" }));
  const search = screen.getByRole("searchbox", { name: "Search components" });
  const select = screen.getByRole("combobox", { name: "Category" });
  const status = within(screen.getByRole("search")).getByRole("status");
  const ai = rail.getByRole("button", { name: /^AI interfaces/ });
  expect(ai).toHaveAccessibleName("AI interfaces 4 components");
  fireEvent.click(ai);
  expect(ai).toHaveAttribute("aria-pressed", "true");
  expect(select).toHaveValue("ai-interfaces");
  expect(status).toHaveTextContent("4 components");
  fireEvent.change(search, { target: { value: "Message" } });
  expect(status).toHaveTextContent("2 components");
  expect(ai).toHaveAccessibleName("AI interfaces 2 components");
  fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
  expect(search).toHaveFocus();
  expect(status).toHaveTextContent("4 components");
  fireEvent.change(select, { target: { value: "" } });
  expect(ai).toHaveAttribute("aria-pressed", "false");
  expect(rail.getByRole("button", { name: /^All components/ })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  fireEvent.change(search, { target: { value: "data display" } });
  expect(screen.getByRole("region", { name: "Data display" })).toBeVisible();
  expect(status).toHaveTextContent("4 components");
});

it("keeps the catalog and its live specimens accessible together", async () => {
  const { container } = render(await UiComponentsPage());
  expect(
    await axe(container, { rules: { "color-contrast": { enabled: false } } }),
  ).toHaveNoViolations();
});
