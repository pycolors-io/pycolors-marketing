import * as React from "react";
import Link from "next/link";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { StarterProFoundations } from "../../components/starters/starter-pro-foundations";

describe("StarterProFoundations", () => {
  it("renders every foundation as a static, readable grid without scroll controls", async () => {
    const { container } = render(
      <StarterProFoundations introduction={<h2>Included</h2>}>
        {["Auth", "Billing", "Data"].map((title) => (
          <article key={title} data-foundation-card="" aria-label={title}>
            <h3>{title}</h3>
            <Link href={`/docs/${title.toLowerCase()}`}>{title} guide</Link>
          </article>
        ))}
      </StarterProFoundations>,
    );

    expect(screen.getAllByRole("article")).toHaveLength(3);
    for (const title of ["Auth", "Billing", "Data"])
      expect(
        screen.getByRole("link", { name: `${title} guide` }),
      ).toBeVisible();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByText("Scroll to explore")).not.toBeInTheDocument();
    expect((await axe(container)).violations).toEqual([]);
  });
});
