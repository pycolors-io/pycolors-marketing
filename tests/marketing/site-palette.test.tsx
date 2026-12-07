import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { HeaderAppearanceMenu } from "@/components/appearance-controls";
import { FooterAppearance } from "@/components/footer-appearance";
import { SiteAppearanceProvider } from "@/components/layout/site-appearance-provider";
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

function page() {
  return render(
    <SiteAppearanceProvider>
      <HeaderAppearanceMenu />
      <FooterAppearance />
    </SiteAppearanceProvider>,
  );
}

afterEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  delete document.documentElement.dataset.marketingStyle;
  delete document.documentElement.dataset.siteStyle;
  document.documentElement.classList.remove("dark", "light");
  document.documentElement.style.colorScheme = "";
});

it("shares the saved mode between header and footer even with an older palette preference", () => {
  localStorage.setItem("pycolors:site-palette:v1", "monochrome");
  localStorage.setItem("theme", "light");
  const first = page();
  const footer = within(screen.getByRole("group", { name: "Color theme" }));
  expect(
    footer.getByRole("button", { name: "Light theme", pressed: true }),
  ).toBeVisible();

  const trigger = screen.getByRole("button", { name: "Appearance" });
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  const menu = within(screen.getByRole("menu", { name: "Appearance" }));
  expect(
    within(menu.getByRole("group", { name: "Color theme" })).getAllByRole(
      "menuitemradio",
    ),
  ).toHaveLength(3);
  const dark = menu.getByRole("menuitemradio", { name: "Dark" });
  fireEvent.click(dark);
  expect(
    footer.getByRole("button", { name: "Dark theme", pressed: true }),
  ).toBeVisible();
  expect(localStorage.getItem("theme")).toBe("dark");
  fireEvent.keyDown(dark, { key: "Escape" });

  fireEvent.click(footer.getByRole("button", { name: "System theme" }));
  expect(localStorage.getItem("theme")).toBe("system");
  first.unmount();
  page();
  fireEvent.keyDown(screen.getByRole("button", { name: "Appearance" }), {
    key: "ArrowDown",
  });
  expect(
    screen.getByRole("menuitemradio", { name: "System", checked: true }),
  ).toBeVisible();
  expect(screen.queryByRole("group", { name: "Site palette" })).toBeNull();
});

it("selects a site style from the keyboard independently of the reading mode", () => {
  // Removed styles (Horizon, Azur) fall back to Monochrome.
  document.documentElement.dataset.marketingStyle = "mono";
  localStorage.setItem("pycolors:site-style:v1", "azur");
  localStorage.setItem("theme", "dark");
  page();
  const trigger = screen.getByRole("button", { name: "Appearance" });
  fireEvent.keyDown(trigger, { key: "ArrowDown" });
  const styles = within(screen.getByRole("group", { name: "Site style" }));
  expect(
    styles.getAllByRole("menuitemradio").map((el) => el.textContent),
  ).toEqual(["Monochrome", "Signature"]);
  expect(
    styles.getByRole("menuitemradio", { name: "Monochrome", checked: true }),
  ).toBeVisible();
  const signature = styles.getByRole("menuitemradio", { name: "Signature" });
  signature.focus();
  fireEvent.keyDown(signature, { key: "Enter" });
  expect(signature).toHaveAttribute("aria-checked", "true");
  expect(document.documentElement.dataset.siteStyle).toBe("signature");
  expect(document.documentElement.dataset.marketingStyle).toBe("signature");
  expect(localStorage.getItem("pycolors:site-style:v1")).toBe("signature");
  // Signature keeps the saved reading preference while it shows light.
  expect(localStorage.getItem("theme")).toBe("dark");
  const mono = screen.getByRole("menuitemradio", { name: "Monochrome" });
  mono.focus();
  fireEvent.keyDown(mono, { key: "Enter" });
  expect(document.documentElement.dataset.siteStyle).toBe("mono");
  expect(
    screen.getByRole("menuitemradio", { name: "Dark", checked: true }),
  ).toBeVisible();
});

it("exposes accessible header and footer controls", async () => {
  const { container } = page();
  expect(await axe(container)).toHaveNoViolations();
});

it("opens the Theme Builder workspace from the appearance menu with the keyboard", () => {
  page();
  fireEvent.keyDown(screen.getByRole("button", { name: "Appearance" }), {
    key: "ArrowDown",
  });
  const action = screen.getByRole("menuitem", { name: "Open Theme Builder" });
  expect(action).toHaveAttribute(
    "href",
    "/tools/theme-builder#theme-builder-workspace",
  );
  // Keep the test document in place after the link's native activation.
  const navigate = vi.fn((event: Event) => event.preventDefault());
  document.addEventListener("click", navigate, { once: true });
  action.focus();
  fireEvent.keyDown(action, { key: "Enter" });
  expect(navigate).toHaveBeenCalledOnce();
  expect(screen.queryByRole("menu", { name: "Appearance" })).toBeNull();
});

it("keeps the reading preference while Signature is active and restores it on exit", () => {
  localStorage.setItem("theme", "dark");
  page();
  fireEvent.keyDown(screen.getByRole("button", { name: "Appearance" }), {
    key: "ArrowDown",
  });
  fireEvent.click(screen.getByRole("menuitemradio", { name: "Signature" }));
  expect(
    screen.getByRole("menuitemradio", { name: "Signature", checked: true }),
  ).toBeVisible();
  expect(document.documentElement).toHaveClass("light");
  expect(screen.queryAllByRole("group", { name: "Color theme" })).toHaveLength(
    0,
  );
  fireEvent.keyDown(window, { key: "d" });
  expect(localStorage.getItem("theme")).toBe("dark");

  fireEvent.click(screen.getByRole("menuitemradio", { name: "Monochrome" }));
  expect(document.documentElement).toHaveClass("dark");
  expect(
    screen.getByRole("menuitemradio", { name: "Dark", checked: true }),
  ).toBeVisible();
  expect(
    screen.getByRole("button", { name: "Dark theme", pressed: true }),
  ).toBeVisible();
});
