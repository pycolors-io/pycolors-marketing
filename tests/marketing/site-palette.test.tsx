import * as React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { FooterAppearance } from "@/components/footer-appearance";
import { FooterPalette } from "@/components/footer-palette";
import { SitePaletteScope } from "@/components/site-palette-preference";
import {
  SITE_PALETTE_STORAGE_KEY,
  LEGACY_UI_PRO_PALETTE_STORAGE_KEY,
} from "@/lib/site-palette";

const theme = vi.hoisted(() => ({ theme: "system", setTheme: vi.fn() }));
vi.mock("fumadocs-ui/provider/base", () => ({ useTheme: () => theme }));

function Picker() {
  return (
    <>
      <SitePaletteScope />
      <FooterPalette />
    </>
  );
}

beforeEach(() => {
  window.localStorage.clear();
  document.documentElement.dataset.sitePalette = "graphite";
  theme.setTheme.mockClear();
});

afterEach(() => {
  vi.restoreAllMocks();
  document.documentElement.removeAttribute("data-site-palette");
});

describe("site palette preference", () => {
  it("explains the fixed Graphite appearance and exposes the saved mode after switching palettes", () => {
    render(<FooterAppearance />);
    const palette = screen.getByRole("group", { name: "Site palette" });
    expect(screen.getByText("Graphite uses dark mode.")).toBeVisible();
    expect(screen.queryByRole("group", { name: "Color theme" })).toBeNull();
    const violet = within(palette).getByRole("button", { name: "PyColors" });
    const monochrome = within(palette).getByRole("button", {
      name: "Monochrome",
    });
    expect(
      within(palette).getByRole("button", { name: "Graphite", pressed: true }),
    ).toBeVisible();
    fireEvent.click(monochrome);
    expect(monochrome).toHaveAttribute("aria-pressed", "true");
    expect(violet).toHaveAttribute("aria-pressed", "false");
    expect(document.documentElement).toHaveAttribute(
      "data-site-palette",
      "monochrome",
    );
    expect(window.localStorage.getItem(SITE_PALETTE_STORAGE_KEY)).toBe(
      "monochrome",
    );
    expect(theme.setTheme).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Dark theme" }));
    expect(theme.setTheme).toHaveBeenCalledWith("dark");
    expect(monochrome).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(violet);
    expect(violet).toHaveAttribute("aria-pressed", "true");
    expect(window.localStorage.getItem(SITE_PALETTE_STORAGE_KEY)).toBe(
      "pycolors",
    );
  });

  it("adopts a legacy UI Pro choice until a site-wide option is selected", () => {
    window.localStorage.setItem(
      LEGACY_UI_PRO_PALETTE_STORAGE_KEY,
      "monochrome",
    );
    const view = render(<Picker />);
    expect(
      screen.getByRole("button", { name: "Monochrome", pressed: true }),
    ).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Graphite" }));
    expect(window.localStorage.getItem(SITE_PALETTE_STORAGE_KEY)).toBe(
      "graphite",
    );
    expect(window.localStorage.getItem(LEGACY_UI_PRO_PALETTE_STORAGE_KEY)).toBe(
      "monochrome",
    );

    view.unmount();
    document.documentElement.removeAttribute("data-site-palette");
    render(<Picker />);
    expect(
      screen.getByRole("button", { name: "Graphite", pressed: true }),
    ).toBeVisible();
    expect(document.documentElement.dataset.sitePalette).toBe("graphite");
  });

  it("keeps controls stable during server rendering without accessing storage", () => {
    const read = vi.spyOn(Storage.prototype, "getItem");
    const html = renderToString(<FooterPalette />);
    const container = document.createElement("div");
    container.innerHTML = html;
    const buttons = container.querySelectorAll("button");
    expect(buttons).toHaveLength(3);
    for (const button of buttons) {
      expect(button).toHaveAttribute("disabled");
      expect(button).toHaveAttribute("aria-pressed", "false");
    }
    expect(read).not.toHaveBeenCalled();
  });

  it("keeps the default and allows switching when browser storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("Storage blocked", "SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Storage blocked", "SecurityError");
    });
    const view = render(<Picker />);
    expect(document.documentElement.dataset.sitePalette).toBe("graphite");
    fireEvent.click(screen.getByRole("button", { name: "Monochrome" }));
    expect(document.documentElement.dataset.sitePalette).toBe("monochrome");
    // Root layouts can remount during client navigation.
    view.unmount();
    render(<Picker />);
    expect(
      screen.getByRole("button", { name: "Monochrome", pressed: true }),
    ).toBeVisible();
    act(() => window.dispatchEvent(new StorageEvent("storage", { key: null })));
  });

  it("synchronizes other tabs, ignores unrelated preferences, and handles clearing storage", () => {
    render(<Picker />);
    for (const [key, newValue, expected] of [
      [SITE_PALETTE_STORAGE_KEY, "monochrome", "monochrome"],
      ["theme", "light", "monochrome"],
      [SITE_PALETTE_STORAGE_KEY, "invalid", "graphite"],
      [SITE_PALETTE_STORAGE_KEY, "monochrome", "monochrome"],
      [null, null, "graphite"],
    ]) {
      act(() => {
        if (key && newValue) window.localStorage.setItem(key, newValue);
        else window.localStorage.clear();
        window.dispatchEvent(new StorageEvent("storage", { key, newValue }));
      });
      expect(document.documentElement.dataset.sitePalette).toBe(expected);
      expect(
        screen.getByRole("button", {
          name: expected === "monochrome" ? "Monochrome" : "Graphite",
        }),
      ).toHaveAttribute("aria-pressed", "true");
    }
  });

  it("keeps multiple controls and newly mounted footers in sync", () => {
    const first = render(<FooterPalette />);
    const second = render(<FooterPalette />);
    fireEvent.click(
      within(first.container).getByRole("button", { name: "Monochrome" }),
    );
    expect(
      within(second.container).getByRole("button", { name: "Monochrome" }),
    ).toHaveAttribute("aria-pressed", "true");
    first.unmount();
    second.unmount();
    render(<FooterPalette />);
    expect(screen.getByRole("button", { name: "Monochrome" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  it("has no automated accessibility violations", async () => {
    const { container } = render(<FooterPalette />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
