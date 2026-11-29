import * as React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { Logo, Logomark } from "@/components/logo";
import { MARKETING_BRAND } from "@/lib/brand-identity";

describe("marketing P identity", () => {
  it("adds a separate symbol while preserving the complete pycolors wordmark", () => {
    render(<Logo />);
    const link = screen.getByRole("link", { name: "PyColors" });
    expect(link).toHaveAttribute("href", "/");
    const drawings = link.querySelectorAll("svg");
    expect(drawings).toHaveLength(1);
    expect(drawings[0]).toHaveAttribute("data-brand-symbol");
    expect(drawings[0]).toHaveAttribute("width", "24");
    expect(drawings[0]).toHaveAttribute("height", "24");
    expect(drawings[0]!.querySelector("path")).toHaveAttribute(
      "d",
      MARKETING_BRAND.symbol.path,
    );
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
      expect(symbol.querySelector("path")).toHaveAttribute(
        "fill",
        "currentColor",
      );
    }
    expect(await axe(container)).toHaveNoViolations();
  });
});
