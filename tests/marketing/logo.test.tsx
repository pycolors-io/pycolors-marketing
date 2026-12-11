import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { Logo, Logomark } from "@/components/logo";

describe("marketing brand identity", () => {
  it("adds a separate symbol while preserving the complete pycolors wordmark", () => {
    render(<Logo />);
    const link = screen.getByRole("link", { name: "PyColors" });
    expect(link).toHaveAttribute("href", "/");
    const drawings = link.querySelectorAll("svg");
    expect(drawings).toHaveLength(1);
    expect(drawings[0]).toHaveAttribute("data-brand-symbol");
    expect(drawings[0]).toHaveAttribute("width", "24");
    expect(drawings[0]).toHaveAttribute("height", "24");
    expect(drawings[0]).toHaveAttribute("data-pycolors-mark");
    expect(drawings[0]!.querySelectorAll("rect")).toHaveLength(4);
    expect(drawings[0]!.querySelectorAll("[data-accent]")).toHaveLength(1);
    const wordmark = link.querySelector("[data-brand-wordmark]");
    expect(wordmark?.tagName).toBe("SPAN");
    expect(wordmark).toHaveTextContent("Pycolors");
    expect(wordmark).toHaveAttribute("aria-hidden", "true");
    expect(link.querySelector("animate, animateTransform")).toBeNull();
  });

  it("offers the complete wordmark alone without changing the accessible brand name", () => {
    render(<Logo showSymbol={false} />);
    const link = screen.getByRole("link", { name: "PyColors" });
    expect(link).toHaveAttribute("href", "/");
    expect(link.querySelectorAll("svg")).toHaveLength(0);
    expect(link.querySelector("[data-brand-symbol]")).toBeNull();
    expect(link.querySelector("[data-brand-wordmark]")).toHaveTextContent(
      "Pycolors",
    );
  });

  it("preserves documentation destinations, custom links and accessible names", async () => {
    const { container } = render(
      <>
        <Logo variant="docs" />
        <Logo href="/about" />
        <Logomark />
      </>,
    );
    expect(screen.getByRole("link", { name: "PyColors Docs" })).toHaveAttribute(
      "href",
      "/docs",
    );
    expect(screen.getByRole("link", { name: "PyColors" })).toHaveAttribute(
      "href",
      "/about",
    );
    for (const symbol of container.querySelectorAll("[data-brand-symbol]")) {
      expect(symbol).toHaveAttribute("aria-hidden", "true");
      expect(symbol).toHaveAttribute("focusable", "false");
      expect(symbol.querySelectorAll("rect")).toHaveLength(4);
    }
    expect(await axe(container)).toHaveNoViolations();
  });
});
