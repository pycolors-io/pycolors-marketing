import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ProductStyleControls,
  ProductStylePreview,
  ProductStyleSurface,
} from "@/components/marketing/product-style-preview";
import { SITE_STYLE_STORAGE_KEY } from "@/lib/product-style";
import { SiteAppearanceProvider } from "@/components/layout/site-appearance-provider";
import { setSiteStyle, useSiteStyle } from "@/lib/use-site-style";
import { demoPaletteState, demoPaletteTokens } from "@/lib/demo-palette";
import type { RootProviderProps } from "fumadocs-ui/provider/next";

vi.mock("fumadocs-ui/provider/next", async (importOriginal) => {
  const { RootProvider } =
    await importOriginal<typeof import("fumadocs-ui/provider/next")>();
  return {
    RootProvider: (props: RootProviderProps) => (
      <RootProvider {...props} search={{ enabled: false }} />
    ),
  };
});

afterEach(() => {
  vi.restoreAllMocks();
  act(() => setSiteStyle("mono"));
  localStorage.clear();
  sessionStorage.clear();
  delete document.documentElement.dataset.siteStyle;
  delete document.documentElement.dataset.marketingStyle;
});

const primary = (id: "monochrome" | "indigo-ledger") =>
  demoPaletteTokens(demoPaletteState({ kind: "preset", id })!).light[
    "--primary"
  ];

/** Drives the site style API the way the appearance menu does. */
function SiteStyleProbe() {
  const style = useSiteStyle();
  return (
    <select
      aria-label="Site style"
      value={style}
      onChange={(event) =>
        setSiteStyle(event.target.value as Parameters<typeof setSiteStyle>[0])
      }
    >
      {["mono"].map((value) => (
        <option key={value} value={value}>
          {value}
        </option>
      ))}
    </select>
  );
}

describe("product preview palettes", () => {
  it("renders the Monochrome Theme Builder palette before hydration", () => {
    const markup = renderToStaticMarkup(
      <ProductStylePreview>
        <ProductStyleSurface>Default</ProductStyleSurface>
      </ProductStylePreview>,
    );
    expect(markup).toContain('data-product-palette="monochrome"');
    expect(markup).toContain(`--primary:${primary("monochrome")};`);
    expect(markup).toMatch(/\.dark \[data-product-palette-scope=/u);
    expect(() =>
      renderToStaticMarkup(<ProductStyleSurface>Orphan</ProductStyleSurface>),
    ).toThrow("ProductStylePreview");
  });

  it("gives each preview its own palette without restyling the site", () => {
    render(
      <>
        <ProductStylePreview>
          <ProductStyleControls />
          <ProductStyleSurface>
            <input aria-label="Project name" />
          </ProductStyleSurface>
        </ProductStylePreview>
        <ProductStylePreview
          initialPalette={{ kind: "preset", id: "pycolors" }}
        >
          <ProductStyleSurface>Independent block</ProductStyleSurface>
        </ProductStylePreview>
      </>,
    );
    const control = screen.getByRole("combobox", { name: "Color palette" });
    const input = screen.getByRole("textbox", { name: "Project name" });
    fireEvent.change(input, { target: { value: "Launch" } });
    fireEvent.change(control, { target: { value: "indigo-ledger" } });

    const surface = input.closest<HTMLElement>("[data-product-palette]")!;
    expect(surface).toHaveAttribute("data-product-palette", "indigo-ledger");
    expect(surface.querySelector("style")?.textContent).toContain(
      `--primary:${primary("indigo-ledger")};`,
    );
    expect(screen.getByDisplayValue("Launch")).toBe(input);
    expect(screen.getByText("Independent block")).toHaveAttribute(
      "data-product-palette",
      "pycolors",
    );
    expect(document.documentElement.dataset.siteStyle).toBeUndefined();
    expect(localStorage.getItem(SITE_STYLE_STORAGE_KEY)).toBeNull();
    expect(
      screen.getByRole<HTMLAnchorElement>("link", {
        name: "Open in Theme Builder",
      }).href,
    ).toContain("/tools/theme-builder#theme=");
  });

  it("generates the preview palette from a brand color", () => {
    render(
      <ProductStylePreview>
        <ProductStyleControls />
        <ProductStyleSurface>Branded</ProductStyleSurface>
      </ProductStylePreview>,
    );
    fireEvent.change(screen.getByRole("combobox", { name: "Color palette" }), {
      target: { value: "brand" },
    });
    fireEvent.change(screen.getByLabelText("Brand color"), {
      target: { value: "#e11d48" },
    });
    const surface = screen.getByText("Branded");
    expect(surface).toHaveAttribute("data-product-palette", "#e11d48");
    expect(surface.querySelector("style")?.textContent).toContain(
      "--primary:#e11d48;",
    );
  });

  it("hydrates a palette surface without replacing server-rendered elements", async () => {
    const specimen = (
      <ProductStylePreview>
        <ProductStyleSurface>
          <input aria-label="Draft" defaultValue="Launch" />
        </ProductStyleSurface>
      </ProductStylePreview>
    );
    const container = document.createElement("div");
    container.innerHTML = renderToString(specimen);
    document.body.append(container);
    const input = container.querySelector("input");
    const onRecoverableError = vi.fn();
    render(specimen, { container, hydrate: true, onRecoverableError });
    await waitFor(() =>
      expect(input?.parentElement).toHaveAttribute(
        "data-product-palette",
        "monochrome",
      ),
    );
    expect(screen.getByRole("textbox")).toBe(input);
    expect(onRecoverableError).not.toHaveBeenCalled();
  });
});

describe("site style preference", () => {
  it("falls back from a removed saved style and follows same-origin storage changes independently of theme", () => {
    localStorage.setItem(SITE_STYLE_STORAGE_KEY, "signature");
    localStorage.setItem("theme", "dark");
    render(
      <SiteAppearanceProvider>
        <SiteStyleProbe />
      </SiteAppearanceProvider>,
    );
    const control = screen.getByRole("combobox");
    // Signature was removed; its saved preference falls back to Monochrome.
    expect(control).toHaveValue("mono");
    expect(document.documentElement.dataset.marketingStyle).toBe("mono");
    act(() => {
      localStorage.setItem(SITE_STYLE_STORAGE_KEY, "mono");
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: SITE_STYLE_STORAGE_KEY,
          newValue: "mono",
          storageArea: localStorage,
        }),
      );
    });
    expect(control).toHaveValue("mono");
    expect(document.documentElement).toHaveClass("dark");
    expect(document.documentElement.dataset.marketingStyle).toBe("mono");
    act(() => {
      sessionStorage.setItem(SITE_STYLE_STORAGE_KEY, "signature");
      window.dispatchEvent(
        new StorageEvent("storage", {
          key: SITE_STYLE_STORAGE_KEY,
          storageArea: sessionStorage,
        }),
      );
    });
    expect(control).toHaveValue("mono");
    act(() => {
      localStorage.setItem(SITE_STYLE_STORAGE_KEY, "signature");
      localStorage.clear();
      window.dispatchEvent(
        new StorageEvent("storage", { key: null, storageArea: localStorage }),
      );
    });
    expect(control).toHaveValue("mono");
    expect(document.documentElement.dataset.marketingStyle).toBe("mono");
  });

  it("keeps a denied write in the current document after navigating", () => {
    localStorage.setItem(SITE_STYLE_STORAGE_KEY, "signature");
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Storage denied", "SecurityError");
    });
    const app = (
      <SiteAppearanceProvider>
        <SiteStyleProbe />
      </SiteAppearanceProvider>
    );
    const mounted = render(app);
    fireEvent.change(screen.getByRole("combobox"), {
      target: { value: "mono" },
    });
    mounted.unmount();
    render(app);
    expect(screen.getByRole("combobox")).toHaveValue("mono");
    expect(document.documentElement.dataset.siteStyle).toBe("mono");
    expect(document.documentElement.dataset.marketingStyle).toBe("mono");
    expect(localStorage.getItem(SITE_STYLE_STORAGE_KEY)).toBe("signature");
  });
});
