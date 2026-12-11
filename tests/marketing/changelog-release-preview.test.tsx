import { render, screen, within } from "@testing-library/react";
import { expect, it } from "vitest";
import { ChangelogReleasePreview } from "@/components/marketing/changelog-release-preview";

it("keeps the Starter Pro edition comparison with its published release", () => {
  const { rerender } = render(<ChangelogReleasePreview version="v1.35.0" />);
  const preview = screen.getByRole("figure", { name: "Starter Pro editions" });

  expect(
    within(preview)
      .getAllByRole("term")
      .map((term) => term.textContent),
  ).toEqual(["Web", "Mobile", "Fullstack"]);
  expect(within(preview).getByText("Shared backend · oRPC")).toBeVisible();

  for (const version of ["v1.34.0", "v1.36.0"]) {
    rerender(<ChangelogReleasePreview version={version} />);
    expect(
      screen.queryByRole("figure", { name: "Starter Pro editions" }),
    ).not.toBeInTheDocument();
  }
});
