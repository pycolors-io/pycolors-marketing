import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { GraphiteTitle } from "@/components/marketing/graphite-title";

it.each([
  ["Compare website templates.", "website templates", "website templates."],
  ["Templates web pour votre site.", "Templates web", "Templates web"],
])("preserves the localized heading %s", (title, phrase, marked) => {
  render(
    <h1>
      <GraphiteTitle phrase={phrase} tone="teal">
        {title}
      </GraphiteTitle>
    </h1>,
  );
  const heading = screen.getByRole("heading", { name: title, level: 1 });
  expect(heading.textContent).toBe(title);
  expect(
    heading.querySelector('[data-graphite-mark="teal"]')?.textContent,
  ).toBe(marked);
});

it("preserves the full title when an editorial phrase no longer occurs in its translation", () => {
  render(
    <h1>
      <GraphiteTitle phrase="desktop">Interface mobile</GraphiteTitle>
    </h1>,
  );
  const heading = screen.getByRole("heading", { name: "Interface mobile" });
  expect(heading.querySelector("[data-graphite-mark]")).toBeNull();
});
