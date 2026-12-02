import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { HeaderAppearanceMenu } from "@/components/appearance-controls";
import { FooterAppearance } from "@/components/footer-appearance";
import { SiteAppearanceProvider } from "@/components/layout/site-appearance-provider";

function page() {
  return render(
    <SiteAppearanceProvider>
      <HeaderAppearanceMenu />
      <FooterAppearance />
    </SiteAppearanceProvider>,
  );
}

afterEach(() => {
  localStorage.clear();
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
  expect(menu.getAllByRole("menuitemradio")).toHaveLength(3);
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

it("exposes accessible header and footer controls", async () => {
  const { container } = page();
  expect(await axe(container)).toHaveNoViolations();
});
