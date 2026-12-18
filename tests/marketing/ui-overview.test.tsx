import { existsSync } from "node:fs";
import { resolve } from "node:path";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import UiPage, {
  generateMetadata as getLocalizedMetadata0,
} from "@/app/[locale]/(site)/ui/page";
import { UI_VERSION, formatVersion } from "@/lib/version";
import { UiSectionNav } from "@/components/marketing/ui-section-nav";
import { uiComponentGroups } from "@/lib/docs/ui-component-groups";

const metadata = await getLocalizedMetadata0({
  params: Promise.resolve({ locale: "en" }),
});

// Radix measures the hidden native input for checkboxes inside the form.
beforeEach(() =>
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
    },
  ),
);
afterEach(() => vi.unstubAllGlobals());

function openWorkspaceTab(name: string) {
  const workspace = screen.getByRole("region", { name: "Workspace preview" });
  fireEvent.mouseDown(within(workspace).getByRole("tab", { name }), {
    button: 0,
    ctrlKey: false,
  });
}

it("links each showroom family to its live component section", () => {
  render(<UiPage />);
  const index = screen.getByRole("navigation", { name: "Browse components" });
  expect(
    within(index)
      .getAllByRole("link")
      .map((link) => link.getAttribute("href")),
  ).toEqual(uiComponentGroups.map((group) => `/ui/components#${group.id}`));
});

describe("UI overview", () => {
  it("connects the live preview, setup, and customization through native links", () => {
    render(<UiPage />);
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.getByRole("main")).toHaveAttribute("id", "content");
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(metadata.alternates).toMatchObject({ canonical: "/ui" });
    expect(
      within(
        screen
          .getByRole("heading", {
            name: "Build your React interface",
            level: 1,
          })
          .closest("section")!,
      ).getByRole("link", { name: "Install PyColors UI" }),
    ).toHaveAttribute("href", "/docs/ui/installation");
    expect(screen.getByRole("link", { name: "Live demo" })).toHaveAttribute(
      "href",
      `#${screen.getByRole("region", { name: "Try PyColors UI" }).id}`,
    );
    expect(
      screen.getByRole("link", { name: "Customize colors" }),
    ).toHaveAttribute("href", "/tools/theme-builder");
    expect(screen.getByRole("link", { name: "Theming guide" })).toHaveAttribute(
      "href",
      "/docs/ui/theming",
    );
    expect(
      screen.getByRole("link", { name: "Open UI Explorer" }),
    ).toHaveAttribute("href", "https://ui.pycolors.io");
    const npm = screen.getByRole("link", {
      name: `@pycolors/ui ${formatVersion(UI_VERSION)}`,
    });
    expect(npm).toHaveAttribute(
      "href",
      "https://www.npmjs.com/package/@pycolors/ui",
    );
    const weeks = screen.getByRole("combobox", { name: "Attendance week" });
    for (const option of within(weeks).getAllByRole("option")) {
      // Node and browser ICU may emit different non-ASCII spaces for this range.
      expect(option.textContent).toBe(
        option.textContent?.replace(/\s+/gu, " "),
      );
    }
    expect(screen.getByText("MIT license")).toBeVisible();
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      "https://github.com/pycolors-io/pycolors-ui",
    );
  });

  it("lets visitors try public components and open the guide for the selected example", () => {
    render(<UiPage />);
    const playground = within(
      screen.getByRole("region", { name: "Component playground" }),
    );
    expect(
      playground.getByRole("tab", { name: "Table", selected: true }),
    ).toBeVisible();
    expect(playground.getByRole("table", { name: "Projects" })).toBeVisible();
    for (const [name, slug] of [
      ["Table", "table"],
      ["Dialog", "dialog"],
      ["AIComposer", "ai-composer"],
    ]) {
      fireEvent.mouseDown(playground.getByRole("tab", { name }), {
        button: 0,
        ctrlKey: false,
      });
      expect(
        playground.getByRole("link", { name: `Read the ${name} guide` }),
      ).toHaveAttribute("href", `/docs/ui/${slug}`);
    }
    expect(
      playground.getByRole("textbox", { name: "Sample message" }),
    ).toBeVisible();
  });

  it("saves edits to the selected table row and discards cancelled edits", () => {
    render(<UiPage />);
    const workshop = within(
      screen.getByRole("region", { name: "Component playground" }),
    );
    const switchTo = (name: string) =>
      fireEvent.mouseDown(workshop.getByRole("tab", { name }), {
        button: 0,
        ctrlKey: false,
      });
    switchTo("Dialog");
    fireEvent.change(
      workshop.getByRole("combobox", { name: "Selected project" }),
      {
        target: { value: "orbit" },
      },
    );
    fireEvent.change(
      workshop.getByRole("combobox", { name: "Color palette" }),
      { target: { value: "coral-signal" } },
    );
    expect(
      workshop.getByRole("combobox", { name: "Selected project" }),
    ).toHaveValue("orbit");
    fireEvent.click(workshop.getByRole("button", { name: "Edit project" }));
    expect(
      screen.getByRole("dialog", { name: "Edit project" }),
    ).toHaveAttribute("data-product-palette", "coral-signal");
    let editor = within(screen.getByRole("dialog", { name: "Edit project" }));
    expect(editor.getByRole("textbox", { name: /^Project name/ })).toHaveValue(
      "Orbit",
    );
    fireEvent.change(editor.getByRole("textbox", { name: /^Project name/ }), {
      target: { value: "Orbit Studio" },
    });
    fireEvent.change(editor.getByRole("combobox", { name: "Status" }), {
      target: { value: "Active" },
    });
    fireEvent.click(editor.getByRole("button", { name: "Save changes" }));
    fireEvent.click(workshop.getByRole("button", { name: "Edit project" }));
    editor = within(screen.getByRole("dialog", { name: "Edit project" }));
    fireEvent.change(editor.getByRole("textbox", { name: /^Project name/ }), {
      target: { value: "Discard this edit" },
    });
    fireEvent.click(editor.getByRole("button", { name: "Cancel" }));
    switchTo("Table");
    const row = workshop.getByRole("row", { name: /Orbit Studio/ });
    expect(within(row).getByRole("cell", { name: "Active" })).toBeVisible();
    expect(workshop.queryByText("Discard this edit")).not.toBeInTheDocument();
    expect(workshop.getByRole("row", { name: /Atlas/ })).toBeVisible();
  });

  it("separates page-section anchors from the UI discovery routes", () => {
    render(<UiPage />);
    const sections = screen.getByRole("navigation", { name: "On this page" });
    const links = within(sections).getAllByRole("link");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "#ui-preview",
      "#ui-components",
      "#ui-pro-components",
      "#ui-themes",
      "#ui-install",
      "#ui-next",
    ]);
    for (const link of links) {
      const id = link.getAttribute("href")!.slice(1);
      const destination = document.getElementById(id);
      expect(link.tagName).toBe("A");
      expect(link).not.toHaveAttribute("role", "button");
      expect(link).toHaveAccessibleName();
      expect(destination).toHaveAccessibleName();
      expect(destination).toHaveAttribute("tabindex", "-1");
    }
    const discovery = screen.getByRole("navigation", {
      name: "PyColors UI navigation",
    });
    expect(discovery).not.toBe(sections);
    expect(within(discovery).getAllByRole("link")).toHaveLength(1);
    expect(
      within(discovery).getByRole("button", {
        name: "Browse PyColors UI: Overview",
      }),
    ).toHaveAttribute("aria-expanded", "false");
    const ids = [...document.querySelectorAll("[id]")].map((node) => node.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("shows six families with direct guide links and separate gallery and Projects routes", () => {
    render(<UiPage />);
    const catalog = within(
      screen.getByRole("region", { name: "Component guides" }),
    );
    const families = {
      Actions: ["button", "dropdown-menu", "tabs"],
      Forms: [
        "input",
        "checkbox",
        "textarea",
        "password-input",
        "native-select",
      ],
      Overlays: ["dialog", "sheet"],
      Data: ["table", "pagination"],
      Feedback: ["alert", "toast", "empty-state", "skeleton"],
      Structure: ["card", "badge", "separator"],
    };
    expect(catalog.getAllByRole("heading", { level: 3 })).toHaveLength(
      Object.keys(families).length,
    );
    for (const [name, slugs] of Object.entries(families)) {
      const heading = catalog.getByRole("heading", { name, level: 3 });
      expect(heading).toBeVisible();
      const links = within(heading.closest("li")!).getAllByRole("link");
      expect(links.map((link) => link.getAttribute("href"))).toEqual(
        slugs.map((slug) => `/docs/ui/${slug}`),
      );
    }
    const pin = catalog.getByRole("button", { name: "Pin project" });
    fireEvent.click(pin);
    expect(pin).toHaveAttribute("aria-pressed", "true");
    const field = catalog.getByRole("textbox", { name: "Project name" });
    fireEvent.change(field, { target: { value: "Atlas" } });
    expect(field).toHaveValue("Atlas");
    expect(
      catalog.getByRole("button", { name: "Rename project" }),
    ).toBeVisible();
    expect(catalog.getByRole("table", { name: "Projects" })).toBeVisible();
    expect(catalog.getByText("Changes saved")).toBeVisible();
    expect(catalog.getByText("Workspace")).toBeVisible();
    const browse = catalog.getByRole("link", { name: "Browse all components" });
    expect(browse).toHaveAttribute("href", "/ui/components");
    const projects = catalog.getByRole("link", {
      name: "Explore Projects components in UI Pro",
    });
    expect(projects).toHaveAttribute(
      "href",
      "/ui/components#projects-components",
    );
    for (const link of catalog
      .getAllByRole("link")
      .filter((link) => link !== browse && link !== projects)) {
      const href = link.getAttribute("href");
      expect(href).toMatch(/^\/docs\/ui(?:\/[a-z-]+)?$/);
      const slug = href === "/docs/ui" ? "index" : href?.split("/").at(-1);
      expect(
        existsSync(resolve("content/docs/ui", `${slug}.mdx`)),
        href ?? "",
      ).toBe(true);
    }
  });

  it("searches guide names and slugs within a family and restores the directory after an empty result", () => {
    render(<UiPage />);
    const catalog = within(
      screen.getByRole("region", { name: "Component guides" }),
    );
    const filters = within(
      catalog.getByRole("search", { name: "Search component guides" }),
    );
    const search = filters.getByRole("searchbox", {
      name: "Find a component guide",
    });
    const family = filters.getByRole("combobox", { name: "Component family" });
    const count = filters.getByRole("status");
    expect(count).toHaveTextContent("19 guides");
    fireEvent.change(family, { target: { value: "Forms" } });
    expect(count).toHaveTextContent("5 guides");
    expect(catalog.getAllByRole("heading", { level: 3 })).toHaveLength(1);
    fireEvent.change(search, { target: { value: "passwordInput" } });
    expect(count).toHaveTextContent("1 guide");
    expect(
      catalog.getByRole("link", { name: "Password Input" }),
    ).toHaveAttribute("href", "/docs/ui/password-input");
    expect(catalog.queryByRole("link", { name: "Checkbox" })).toBeNull();
    fireEvent.change(search, { target: { value: "tabs" } });
    expect(count).toHaveTextContent("0 guides");
    expect(catalog.getByText("No matching guides")).toBeVisible();
    fireEvent.click(catalog.getByRole("button", { name: "Reset filters" }));
    expect(search).toHaveFocus();
    expect(family).toHaveValue("");
    expect(search).toHaveValue("");
    expect(count).toHaveTextContent("19 guides");
    expect(catalog.getByRole("button", { name: "Pin project" })).toBeVisible();
  });

  it("keeps demo controls when switching modes without changing the page theme", () => {
    render(<UiPage />);
    const rootClass = document.documentElement.className;
    const rootStyle = document.documentElement.style.cssText;
    const preview = screen.getByRole("region", { name: "Your theme in use" });
    const lightStyle = preview.style.cssText;
    openWorkspaceTab("Settings");
    const name = screen.getByRole("textbox", {
      name: /^Workspace display name/,
    });
    fireEvent.change(name, { target: { value: "Aurora Studio" } });
    fireEvent.click(screen.getByRole("checkbox", { name: /Weekly summary/ }));
    fireEvent.click(screen.getByRole("button", { name: "Save demo settings" }));
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Activity" }), {
      button: 0,
      ctrlKey: false,
    });
    for (const mode of ["Dark", "Light"]) {
      fireEvent.click(screen.getByRole("radio", { name: mode }));
      expect(preview).toHaveAttribute(
        "data-theme-builder-components",
        mode.toLowerCase(),
      );
      expect(screen.getByRole("tab", { name: "Activity" })).toHaveAttribute(
        "aria-selected",
        "true",
      );
      expect(screen.getByText("Design review completed")).toBeVisible();
      openWorkspaceTab("Settings");
      expect(
        screen.getByRole("textbox", { name: /^Workspace display name/ }),
      ).toHaveValue("Aurora Studio");
      expect(
        screen.getByRole("checkbox", { name: /Weekly summary/ }),
      ).toBeChecked();
      expect(
        screen.getByText("Demo settings saved in this preview."),
      ).toBeVisible();
      openWorkspaceTab("Activity");
      expect(document.documentElement.className).toBe(rootClass);
      expect(document.documentElement.style.cssText).toBe(rootStyle);
      if (mode === "Dark") expect(preview.style.cssText).not.toBe(lightStyle);
      else expect(preview.style.cssText).toBe(lightStyle);
    }
  });

  it("changes preview accents locally without losing workspace edits", () => {
    render(<UiPage />);
    const preview = screen.getByRole("region", { name: "Your theme in use" });
    const initial = preview.style.cssText;
    const rootStyle = document.documentElement.style.cssText;
    openWorkspaceTab("Settings");
    const name = screen.getByRole("textbox", {
      name: /^Workspace display name/,
    });
    fireEvent.change(name, { target: { value: "Aurora Studio" } });
    fireEvent.click(screen.getByRole("radio", { name: "Violet" }));
    expect(preview.style.getPropertyValue("--primary")).toBe("#6b2fd4");
    expect(name).toHaveValue("Aurora Studio");
    fireEvent.click(screen.getByRole("radio", { name: "Dark" }));
    expect(preview.style.getPropertyValue("--primary")).toBe("#c4a7ff");
    fireEvent.click(screen.getByRole("radio", { name: "Graphite" }));
    fireEvent.click(screen.getByRole("radio", { name: "Light" }));
    expect(preview.style.cssText).toBe(initial);
    expect(document.documentElement.style.cssText).toBe(rootStyle);
  });

  it("validates edits, commits them to the workspace preview and can restore the sample", () => {
    render(<UiPage />);
    const result = screen.getByRole("region", {
      name: "Workspace preview",
    });
    openWorkspaceTab("Settings");
    const name = screen.getByRole("textbox", {
      name: /^Workspace display name/,
    });
    const email = screen.getByRole("textbox", { name: /^Contact email/ });
    fireEvent.change(name, { target: { value: "Aurora Studio" } });
    fireEvent.change(email, { target: { value: "invalid" } });
    fireEvent.click(screen.getByRole("button", { name: "Save demo settings" }));
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(result).toHaveTextContent("Northstar Studio");
    expect(result).not.toHaveTextContent("Aurora Studio");
    fireEvent.change(email, { target: { value: "team@example.com" } });
    fireEvent.click(screen.getByRole("checkbox", { name: /Weekly summary/ }));
    fireEvent.click(screen.getByRole("button", { name: "Save demo settings" }));
    expect(result).toHaveTextContent("Aurora Studio");
    expect(result).toHaveTextContent("team@example.com");
    expect(
      within(result).getByText("Weekly summary", { selector: "dt" })
        .parentElement,
    ).toHaveTextContent("Enabled");
    fireEvent.click(screen.getByRole("button", { name: "Reset workspace" }));
    expect(name).toHaveValue("Northstar Studio");
    expect(email).toHaveValue("hello@example.com");
    expect(
      screen.getByRole("checkbox", { name: /Weekly summary/ }),
    ).not.toBeChecked();
    expect(result).not.toHaveTextContent("Aurora Studio");
  });

  it("composes themed conversation primitives with working copy, reset and documentation links", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
    try {
      render(<UiPage />);
      const section = screen.getByRole("region", {
        name: "Your assistant. Your visual language.",
      });
      const demo = within(section);
      expect(
        screen.getByRole("region", { name: "Your theme in use" }),
      ).toContainElement(section);
      expect(
        screen.getByRole("link", { name: "Try conversation primitives" }),
      ).toHaveAttribute("href", "#conversation-primitives");
      for (const [name, slug] of [
        ["AIConversation", "ai-conversation"],
        ["AIMessage", "ai-message"],
        ["AIMessageActions", "ai-message-actions"],
      ]) {
        expect(demo.getByRole("link", { name })).toHaveAttribute(
          "href",
          `/docs/ui/${slug}`,
        );
      }
      fireEvent.click(
        demo.getByRole("button", { name: "Copy sample response 1" }),
      );
      await waitFor(() =>
        expect(writeText).toHaveBeenCalledWith(
          expect.stringContaining("Start with one useful flow."),
        ),
      );
      fireEvent.click(
        demo.getByRole("button", { name: "Add sample exchange" }),
      );
      expect(demo.getAllByRole("listitem").length).toBe(7);
      fireEvent.click(screen.getByRole("radio", { name: "Dark" }));
      expect(
        demo.getByText("4 sample messages · Stored only in this preview."),
      ).toBeVisible();
      for (let i = 0; i < 8; i++)
        fireEvent.click(
          demo.getByRole("button", { name: "Add sample exchange" }),
        );
      expect(
        demo.getByRole("button", { name: "Add sample exchange" }),
      ).toBeDisabled();
      fireEvent.click(demo.getByRole("button", { name: "Reset conversation" }));
      expect(
        demo.getByText("2 sample messages · Stored only in this preview."),
      ).toBeVisible();
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("passes structural accessibility checks with the real component demo", async () => {
    const { container } = render(<UiPage />);
    expect(
      await axe(container, {
        rules: { "color-contrast": { enabled: false } },
      }),
    ).toHaveNoViolations();
  });

  it("highlights the TSX example and copies the complete component with its line breaks", async () => {
    const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    try {
      render(<UiPage />);
      const source =
        'import { Button } from "@pycolors/ui";\n\nexport function SaveButton() {\n  return <Button>Save changes</Button>;\n}';
      await waitFor(() =>
        expect(
          screen
            .getByRole("region", { name: "Button usage example" })
            .querySelector("code")?.textContent,
        ).toBe(source),
      );
      const example = screen.getByRole("region", {
        name: "Button usage example",
      });
      expect(example.querySelectorAll("span[style]").length).toBeGreaterThan(3);
      const copy = screen.getByRole("button", { name: "Copy Text" });
      expect(copy.querySelector("svg")).not.toBeNull();
      fireEvent.click(copy);
      await waitFor(() => expect(writeText).toHaveBeenCalledWith(source));
      expect(
        await screen.findByRole("button", { name: "Copied Text" }),
      ).toBeVisible();
    } finally {
      if (original) Object.defineProperty(navigator, "clipboard", original);
      else Reflect.deleteProperty(navigator, "clipboard");
    }
  });
});

describe("UI discovery navigation", () => {
  it.each([
    ["overview", "/ui"],
    ["components", "/ui/components"],
    ["themes", "/tools/theme-builder"],
    ["patterns", "/ui/patterns"],
    ["examples", "/ui/examples"],
    ["blocks", "/blocks"],
    ["pages", "/pages"],
  ] as const)("identifies only the current %s page", async (active, href) => {
    render(<UiSectionNav active={active} />);
    const nav = screen.getByRole("navigation", {
      name: "PyColors UI navigation",
    });
    expect(within(nav).getAllByRole("link")).toHaveLength(1);
    const trigger = within(nav).getByRole("button", {
      name: /^Browse PyColors UI:/,
    });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    const docsHref = active === "blocks" ? "/docs/blocks" : "/docs/ui";
    expect(
      within(nav).getByRole("link", { name: "Documentation" }),
    ).toHaveAttribute("href", docsHref);
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    const menu = await screen.findByRole("menu");
    const links = within(menu).getAllByRole("menuitem");
    expect(links.map((link) => link.getAttribute("href"))).toEqual([
      "/ui",
      "/ui/components",
      "/blocks",
      "/pages",
      "/tools/theme-builder",
      "/ui/patterns",
      "/ui/examples",
      docsHref,
    ]);
    expect(links.every((link) => link.tagName === "A")).toBe(true);
    const current = links.filter(
      (link) => link.getAttribute("aria-current") === "page",
    );
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveAttribute("href", href);
    expect(await axe(menu)).toHaveNoViolations();
    fireEvent.keyDown(menu, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(trigger).toHaveFocus());
  });
});
