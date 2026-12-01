import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { UiProjectsShowcase } from "@/app/[locale]/(site)/ui/ui-projects-showcase";

afterEach(() => vi.unstubAllEnvs());

it("connects the portfolio, allocation and roadmap demos to their Projects component and identifies the private pack", () => {
  vi.stubEnv("UI_PRO_PROJECTS_PREVIEW_ORIGIN", "");
  render(<UiProjectsShowcase />);
  const region = within(
    screen.getByRole("region", { name: "Project planning" }),
  );
  expect(region.getByText("Private preview")).toBeVisible();
  expect(
    region.getByRole("link", { name: "Explore the Projects pack" }),
  ).toHaveAttribute("href", "/ui-pro/projects");
  expect(region.getByRole("tab", { name: "Portfolio" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  for (const [tab, file, title, thumbnail] of [
    [
      "Portfolio",
      "project-overview",
      "Projects overview",
      "project-overview-card",
    ],
    [
      "Allocation",
      "project-allocation",
      "Project allocation matrix",
      "project-allocation",
    ],
    ["Roadmap", "project-roadmap", "Project roadmap", "project-roadmap"],
  ]) {
    fireEvent.mouseDown(region.getByRole("tab", { name: tab }), {
      button: 0,
      ctrlKey: false,
    });
    const panel = within(region.getByRole("tabpanel", { name: tab }));
    expect(panel.getByRole("heading", { name: title })).toBeVisible();
    expect(
      panel.getByRole("link", { name: "Component details" }),
    ).toHaveAttribute("href", "/ui-pro/components/" + file);
    expect(panel.getByRole("status")).toHaveTextContent("unavailable");
    expect(panel.getByRole("img")).toHaveAttribute(
      "src",
      "/images/ui-pro/" + thumbnail + ".webp",
    );
    expect(panel.getByRole("button", { name: "Get the code" })).toBeVisible();
  }
});
