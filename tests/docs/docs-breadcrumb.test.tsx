import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { DocsBreadcrumb } from "../../components/docs/docs-breadcrumb";

it("preserves document order, full labels and only the available parent links", () => {
  const { rerender } = render(<DocsBreadcrumb items={[]} />);
  expect(screen.queryByRole("navigation")).toBeNull();

  const title = "Why buy instead of building";
  rerender(
    <DocsBreadcrumb
      items={[
        { label: "Docs", href: "/docs" },
        { label: "Starter Pro" },
        { label: title },
      ]}
    />,
  );
  const nav = within(screen.getByRole("navigation", { name: "Breadcrumb" }));
  const trail = within(nav.getByRole("list"));
  expect(
    trail.getAllByRole("listitem").map((item) => item.textContent),
  ).toEqual(["Docs", "Starter Pro", title]);
  expect(trail.getByRole("link", { name: "Docs" })).toHaveAttribute(
    "href",
    "/docs",
  );
  expect(trail.getAllByRole("link")).toHaveLength(1);
  expect(trail.getByText(title)).toHaveAttribute("aria-current", "page");
});
