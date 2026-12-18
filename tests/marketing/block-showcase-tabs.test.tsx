import { useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import BlockPreviewPage from "@/app/[locale]/(preview)/blocks/[category]/[block]/preview/page";
import { setSiteStyle } from "@/lib/use-site-style";
import { SITE_STYLE_STORAGE_KEY } from "@/lib/product-style";
import { BlockShowcaseTabs } from "../../components/marketing/blocks/block-showcase-tabs";
import { BlockCatalogExample } from "../../components/marketing/blocks/block-catalog-example";

vi.mock("fumadocs-ui/components/dynamic-codeblock", () => ({
  DynamicCodeBlock: ({ code }: { code: string }) => (
    <pre data-testid="highlighted-source">{code}</pre>
  ),
}));

const source =
  'import { Button } from "@pycolors/ui";\nexport const Action = () => <Button>Save</Button>;';
function Demo() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Count {count}</button>;
}
const links = {
  preview: "/blocks/data/stats-overview/preview",
  source: "/docs/blocks/data/stats-overview#copy-source",
};
function Showcase() {
  return (
    <BlockShowcaseTabs
      blockId="data/stats-overview"
      preview={<Demo />}
      previewHref={links.preview}
      sourceHref={links.source}
      source={{
        directory: "src/components/blocks/action",
        files: [{ path: "index.tsx", content: source, language: "tsx" }],
      }}
    />
  );
}
function showcase() {
  return render(<Showcase />);
}
function openOptions() {
  fireEvent.click(screen.getByRole("button", { name: "Preview options" }));
}
afterEach(() => {
  delete document.documentElement.dataset.siteStyle;
  localStorage.removeItem(SITE_STYLE_STORAGE_KEY);
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Block showcase", () => {
  it("defers highlighting, preserves demo state across tabs and resets explicitly", () => {
    showcase();
    expect(screen.queryByTestId("highlighted-source")).not.toBeInTheDocument();
    const example = screen.getByRole("button", { name: "Count 0" });
    const sample = example.closest("[data-product-palette]");
    expect(sample).toHaveAttribute("data-product-palette", "monochrome");
    expect(
      screen.queryByRole("combobox", { name: "Color palette" }),
    ).toBeNull();
    fireEvent.click(example);
    openOptions();
    expect(
      screen.getByRole("link", { name: "Open preview in new tab" }),
    ).toHaveAttribute(
      "href",
      "/blocks/data/stats-overview/preview?palette=monochrome",
    );
    fireEvent.change(screen.getByRole("combobox", { name: "Color palette" }), {
      target: { value: "emerald-console" },
    });
    expect(sample).toHaveAttribute("data-product-palette", "emerald-console");
    // The showcase palette never restyles the site.
    expect(document.documentElement.dataset.siteStyle).toBeUndefined();
    expect(screen.getByRole("button", { name: "Count 1" })).toBe(example);
    expect(
      screen.getByRole("link", { name: "Open preview in new tab" }),
    ).toHaveAttribute(
      "href",
      "/blocks/data/stats-overview/preview?palette=emerald-console",
    );
    const preview = screen.getByRole("tab", { name: "Preview" });
    preview.focus();
    fireEvent.keyDown(preview, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Code" })).toHaveFocus();
    expect(screen.getByTestId("highlighted-source")).toHaveTextContent("Save");
    expect(
      screen
        .getByTestId("highlighted-source")
        .closest("[data-product-palette]"),
    ).toBeNull();
    fireEvent.keyDown(screen.getByRole("tab", { name: "Code" }), {
      key: "Home",
    });
    expect(screen.getByRole("button", { name: "Count 1" })).toBeVisible();
    openOptions();
    fireEvent.click(screen.getByRole("button", { name: "Reset preview" }));
    expect(screen.getByRole("button", { name: "Count 0" })).toBeVisible();
    openOptions();
    const mobile = screen.getByRole("button", { name: "Mobile preview" });
    fireEvent.click(mobile);
    expect(mobile).toHaveAttribute("aria-pressed", "true");
    expect(
      screen
        .getByRole("button", { name: "Count 0" })
        .closest("[data-preview-layout]"),
    ).toHaveAttribute("data-preview-layout", "mobile");
  });

  it.each([
    { palette: "indigo-ledger", brand: undefined, selected: "indigo-ledger" },
    { palette: undefined, brand: "#E11D48", selected: "brand" },
    { palette: undefined, brand: undefined, selected: "monochrome" },
    { palette: "legacy", brand: "red", selected: "monochrome" },
    { palette: ["azur"], brand: undefined, selected: "monochrome" },
  ])(
    "opens a standalone preview with the validated palette $selected",
    async ({ palette, brand, selected }) => {
      setSiteStyle("mono");
      const { container } = render(
        await BlockPreviewPage({
          params: Promise.resolve({
            category: "account",
            block: "onboarding-checklist",
          }),
          searchParams: Promise.resolve({ palette, brand }),
        }),
      );
      expect(
        screen.getByRole("combobox", { name: "Color palette" }),
      ).toHaveValue(selected);
      expect(
        container
          .querySelector("[data-slot='onboarding-checklist']")
          ?.closest("[data-product-palette]"),
      ).toHaveAttribute(
        "data-product-palette",
        selected === "brand" ? "#e11d48" : selected,
      );
      expect(localStorage.getItem(SITE_STYLE_STORAGE_KEY)).toBe("mono");
    },
  );

  it("closes preview options on Escape, after an action and on an outside press", () => {
    showcase();
    const options = screen.getByRole("button", { name: "Preview options" });
    expect(screen.queryByRole("group", { name: "Preview options" })).toBeNull();
    fireEvent.click(options);
    const commands = screen.getByRole("group", { name: "Preview options" });
    expect(options).toHaveAttribute("aria-controls", commands.id);
    expect(options).toHaveAttribute("aria-expanded", "true");
    const mobile = screen.getByRole("button", { name: "Mobile preview" });
    mobile.focus();
    fireEvent.keyDown(mobile, { key: "Escape" });
    expect(options).toHaveFocus();
    expect(options).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(options);
    fireEvent.click(mobile);
    expect(mobile).toHaveAttribute("aria-pressed", "true");
    expect(options).toHaveFocus();
    expect(options).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(options);
    fireEvent.pointerDown(document.body);
    expect(options).toHaveAttribute("aria-expanded", "false");
  });

  it.each([true, false])(
    "serves real preview and source links without scripting (lead: %s)",
    (lead) => {
      const markup = renderToStaticMarkup(
        <BlockCatalogExample lead={lead} title="Stats overview" links={links}>
          <Showcase />
        </BlockCatalogExample>,
      );
      const fallback = markup.match(/<noscript>(.*?)<\/noscript>/s)?.[1];
      expect(fallback).toContain(`href="${links.preview}"`);
      expect(fallback).toContain(`href="${links.source}"`);
      expect(markup.includes('role="tablist"')).toBe(lead);
    },
  );

  it("keeps the fullscreen exit reachable while reading the public source", () => {
    let active: Element | null = null;
    const exit = vi.fn(async () => {
      active = null;
      document.dispatchEvent(new Event("fullscreenchange"));
    });
    Object.defineProperties(document, {
      fullscreenEnabled: { configurable: true, value: true },
      fullscreenElement: { configurable: true, get: () => active },
      exitFullscreen: { configurable: true, value: exit },
    });
    try {
      const { container } = showcase();
      const studio = container.firstElementChild!;
      const enter = vi.fn(async () => {
        active = studio;
        document.dispatchEvent(new Event("fullscreenchange"));
      });
      Object.defineProperty(studio, "requestFullscreen", { value: enter });
      openOptions();
      fireEvent.click(screen.getByRole("button", { name: "Enter fullscreen" }));
      expect(enter).toHaveBeenCalledOnce();
      const code = screen.getByRole("tab", { name: "Code" });
      fireEvent.click(code);
      expect(screen.getByTestId("highlighted-source")).toHaveTextContent(
        "Save",
      );
      fireEvent.click(screen.getByRole("button", { name: "Exit full screen" }));
      expect(exit).toHaveBeenCalledOnce();
      expect(
        screen.queryByRole("button", { name: "Exit full screen" }),
      ).toBeNull();
      expect(code).toHaveFocus();
    } finally {
      Reflect.deleteProperty(document, "fullscreenEnabled");
      Reflect.deleteProperty(document, "fullscreenElement");
      Reflect.deleteProperty(document, "exitFullscreen");
    }
  });

  it("copies the complete source and offers manual selection on clipboard failure", async () => {
    const writeText = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error("Denied"));
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    showcase();
    fireEvent.click(screen.getByRole("tab", { name: "Code" }));
    fireEvent.click(screen.getByRole("button", { name: "Copy file" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("index.tsx copied."),
    );
    expect(writeText).toHaveBeenCalledWith(source);
    fireEvent.click(screen.getByRole("button", { name: "File copied" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Select the code and copy it manually.",
      ),
    );
    expect(screen.getByTestId("highlighted-source").textContent).toBe(source);
  });
});
