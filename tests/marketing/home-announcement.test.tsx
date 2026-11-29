import * as React from "react";
import { render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { HomeAnnouncement } from "@/components/marketing/home-announcement";
import {
  LATEST_MARKETING_RELEASE,
  MARKETING_RELEASE_HREF,
} from "@/lib/marketing-release";

describe("homepage announcement", () => {
  it("links to the canonical public release and renders its machine-readable date", () => {
    render(<HomeAnnouncement />);
    const announcement = screen.getByRole("complementary", {
      name: "Latest release",
    });
    const release = within(announcement).getByRole("link", {
      name: /What’s new in PyColors/,
    });
    expect(release).toHaveAttribute("href", MARKETING_RELEASE_HREF);
    expect(release).toHaveTextContent(`v${LATEST_MARKETING_RELEASE.version}`);
    const time = release.querySelector("time")!;
    expect(time).toHaveAttribute("datetime", LATEST_MARKETING_RELEASE.dateISO);
    expect(time).toHaveTextContent(
      new Intl.DateTimeFormat("en", {
        dateStyle: "medium",
        timeZone: "UTC",
      }).format(new Date(`${LATEST_MARKETING_RELEASE.dateISO}T00:00:00Z`)),
    );
  });

  it("provides a direct native product anchor without adding headings or controls", () => {
    const { container } = render(<HomeAnnouncement />);
    expect(
      screen.getByRole("link", { name: "Explore products" }),
    ).toHaveAttribute("href", "#start-with-pycolors");
    expect(screen.getAllByRole("link")).toHaveLength(2);
    expect(container.querySelector("h1,h2,section,button,form")).toBeNull();
    expect(renderToString(<HomeAnnouncement />)).toContain(
      LATEST_MARKETING_RELEASE.dateISO,
    );
  });

  it("keeps its announcement and release destinations accessible", async () => {
    const { container } = render(<HomeAnnouncement />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
