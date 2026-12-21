import * as React from "react";
import { render, screen, within } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { HomeDirectories } from "@/components/marketing/home-directories";

const listings = [
  { name: "Alpha", href: "https://alpha.example/pycolors" },
  { name: "Beta", href: "https://beta.example/pycolors" },
  { name: "Gamma", href: "https://gamma.example/pycolors" },
] as const;

describe("homepage directory listings", () => {
  it("leaves no server markup until three distinct directories are verified", () => {
    expect(renderToStaticMarkup(<HomeDirectories />)).toBe("");
    expect(renderToStaticMarkup(<HomeDirectories directories={[]} />)).toBe("");
    expect(
      renderToStaticMarkup(
        <HomeDirectories
          directories={[
            listings[0],
            listings[1],
            { name: "Alpha again", href: "https://www.alpha.example/other" },
          ]}
        />,
      ),
    ).toBe("");
  });

  it("renders a named navigation with one direct link per directory", async () => {
    const { container } = render(
      <HomeDirectories directories={[...listings, listings[0]]} />,
    );
    const nav = within(
      screen.getByRole("navigation", { name: "Discover us on" }),
    );
    expect(nav.getAllByRole("link")).toHaveLength(3);
    for (const { name, href } of listings) {
      expect(nav.getByRole("link", { name })).toHaveAttribute("href", href);
    }
    expect(await axe(container)).toHaveNoViolations();
  });
});
