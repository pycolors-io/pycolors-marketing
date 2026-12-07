import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SiteAppearanceProvider } from "@/components/layout/site-appearance-provider";
import { AppearanceControls } from "@/components/appearance-controls";
import { getSiteStyle, setSiteStyle } from "@/lib/use-site-style";
import { SITE_STYLE_STORAGE_KEY } from "@/lib/product-style";
import { standalonePreviewPattern } from "@/lib/blocks/catalog";
import { PathnameContext } from "next/dist/shared/lib/hooks-client-context.shared-runtime";

afterEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.marketingStyle;
  delete document.documentElement.dataset.siteStyle;
  document.documentElement.classList.remove("dark", "light");
  document.documentElement.style.colorScheme = "";
  vi.restoreAllMocks();
});

function page() {
  render(
    <SiteAppearanceProvider>
      <AppearanceControls />
      <input aria-label="Draft" defaultValue="Example" />
    </SiteAppearanceProvider>,
  );
}

function expectMode(mode: "light" | "dark") {
  expect(document.documentElement).toHaveClass(mode);
  expect(document.documentElement).not.toHaveClass(
    mode === "light" ? "dark" : "light",
  );
  expect(document.documentElement.style.colorScheme).toBe(mode);
}

it("applies the saved mode, hotkey, storage and system changes without remounting the page", () => {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  let dark = false;
  const os: MediaQueryList = {
    ...media,
    get matches() {
      return dark;
    },
    addListener(listener) {
      if (listener) listeners.add(listener);
    },
    removeListener(listener) {
      if (listener) listeners.delete(listener);
    },
  };
  function changeSystemMode(isDark: boolean) {
    dark = isDark;
    const event = Object.assign(new Event("change"), {
      matches: dark,
      media: os.media,
    });
    listeners.forEach((listener) => listener(event));
  }
  vi.spyOn(window, "matchMedia").mockReturnValue(os);
  localStorage.setItem("theme", "system");
  page();
  const draft = screen.getByRole<HTMLInputElement>("textbox");
  fireEvent.change(draft, { target: { value: "Still editing" } });
  expectMode("light");
  fireEvent.click(screen.getByRole("button", { name: "Dark theme" }));
  expectMode("dark");
  fireEvent.keyDown(window, { key: "d" });
  expectMode("light");
  expect(localStorage.getItem("theme")).toBe("light");
  fireEvent.click(screen.getByRole("button", { name: "System theme" }));
  act(() => setSiteStyle("signature"));
  act(() => changeSystemMode(true));
  expectMode("light");
  expect(localStorage.getItem("theme")).toBe("system");
  act(() => setSiteStyle("mono"));
  expectMode("dark");
  act(() => {
    localStorage.setItem("theme", "light");
    window.dispatchEvent(
      new StorageEvent("storage", { key: "theme", newValue: "light" }),
    );
  });
  expectMode("light");
  expect(
    screen.getByRole("button", { name: "Light theme", pressed: true }),
  ).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "System theme" }));
  expectMode("dark");
  act(() => {
    changeSystemMode(false);
  });
  expectMode("light");
  expect(localStorage.getItem("theme")).toBe("system");
  expect(screen.getByRole("textbox")).toBe(draft);
  expect(draft).toHaveValue("Still editing");
});

it("keeps the first render in Signature's effective mode and follows style changes from another tab", () => {
  localStorage.setItem("theme", "dark");
  localStorage.setItem(SITE_STYLE_STORAGE_KEY, "signature");
  document.documentElement.dataset.siteStyle = "signature";
  document.documentElement.dataset.marketingStyle = "signature";
  const addClass = vi.spyOn(document.documentElement.classList, "add");
  page();
  expect(addClass.mock.calls.flat()).not.toContain("dark");
  expectMode("light");
  act(() => {
    localStorage.setItem(SITE_STYLE_STORAGE_KEY, "horizon");
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: SITE_STYLE_STORAGE_KEY,
        newValue: "horizon",
      }),
    );
  });
  expect(getSiteStyle()).toBe("horizon");
  expectMode("dark");
});

it("restores the document appearance when navigating between a standalone block and the site", () => {
  localStorage.setItem("theme", "dark");
  localStorage.setItem(SITE_STYLE_STORAGE_KEY, "signature");
  function content(pathname: string) {
    return (
      <PathnameContext.Provider value={pathname}>
        <SiteAppearanceProvider
          standalonePreviewPattern={standalonePreviewPattern}
        >
          <main>PyColors</main>
        </SiteAppearanceProvider>
      </PathnameContext.Provider>
    );
  }
  const view = render(content("/fr/docs"));
  expectMode("light");
  view.rerender(content("/fr/blocks/account/onboarding-checklist/preview"));
  expectMode("dark");
  view.rerender(content("/fr/blocks/account/unknown/preview"));
  expectMode("light");
  expect(localStorage.getItem("theme")).toBe("dark");
});

it("supports in-memory theme changes when storage is denied", () => {
  for (const method of ["getItem", "setItem"] as const) {
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new DOMException("Storage denied", "SecurityError");
    });
  }
  page();
  expectMode("light");
  fireEvent.click(screen.getByRole("button", { name: "Dark theme" }));
  expectMode("dark");
  act(() => setSiteStyle("signature"));
  expectMode("light");
  act(() => setSiteStyle("azur"));
  expectMode("dark");
  fireEvent.click(screen.getByRole("button", { name: "Light theme" }));
  expectMode("light");
  act(() => window.dispatchEvent(new StorageEvent("storage", { key: null })));
});
