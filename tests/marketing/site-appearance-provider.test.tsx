import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SiteAppearanceProvider } from "@/components/layout/site-appearance-provider";
import { AppearanceControls } from "@/components/appearance-controls";
import { SITE_PALETTE_STORAGE_KEY } from "@/lib/site-palette";

afterEach(() => {
  localStorage.clear();
  document.documentElement.removeAttribute("data-site-palette");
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

it("applies the saved mode, hotkey, storage and system changes in Graphite across palette switches", () => {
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
  act(() => changeSystemMode(true));
  expectMode("dark");
  act(() => {
    localStorage.setItem("theme", "light");
    window.dispatchEvent(
      new StorageEvent("storage", { key: "theme", newValue: "light" }),
    );
  });
  expectMode("light");
  fireEvent.click(screen.getByRole("button", { name: "PyColors" }));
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
  act(() => {
    localStorage.setItem(SITE_PALETTE_STORAGE_KEY, "graphite");
    window.dispatchEvent(
      new StorageEvent("storage", {
        key: SITE_PALETTE_STORAGE_KEY,
        newValue: "graphite",
      }),
    );
  });
  expectMode("light");
  expect(localStorage.getItem("theme")).toBe("system");
  expect(screen.getByRole("textbox")).toBe(draft);
  expect(draft).toHaveValue("Still editing");
});

it("supports in-memory theme and palette choices when storage is denied", () => {
  for (const method of ["getItem", "setItem"] as const) {
    vi.spyOn(Storage.prototype, method).mockImplementation(() => {
      throw new DOMException("Storage denied", "SecurityError");
    });
  }
  page();
  expectMode("light");
  fireEvent.click(screen.getByRole("button", { name: "Dark theme" }));
  expectMode("dark");
  fireEvent.click(screen.getByRole("button", { name: "Monochrome" }));
  expectMode("dark");
  fireEvent.click(screen.getByRole("button", { name: "Light theme" }));
  fireEvent.click(screen.getByRole("button", { name: "Graphite" }));
  expectMode("light");
  act(() => window.dispatchEvent(new StorageEvent("storage", { key: null })));
});
