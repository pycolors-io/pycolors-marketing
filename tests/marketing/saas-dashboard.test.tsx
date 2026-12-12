import * as React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { Dashboard } from "@/components/saas-pages/dashboard";

function totals() {
  const overview = screen.getByRole("region", {
    name: "All workspace projects",
  });
  return within(overview)
    .getAllByRole("definition")
    .map((item) => item.textContent);
}

function click(name: string | RegExp) {
  fireEvent.click(screen.getByRole("button", { name }));
}

function filter(value: string) {
  fireEvent.change(screen.getByRole("combobox", { name: "Project status" }), {
    target: { value },
  });
}

describe("SaaS project dashboard", () => {
  it("sorts the entire portfolio before slicing pages", async () => {
    const { container } = render(<Dashboard />);
    expect(totals()).toEqual(["8", "5", "3", "3"]);
    expect(screen.getByRole("status")).toHaveTextContent("Showing 1–4 of 8");
    expect(screen.getAllByRole("row")).toHaveLength(5);
    click("Next page");
    expect(screen.getByRole("status")).toHaveTextContent("Showing 5–8 of 8");
    expect(screen.getByRole("status")).toHaveFocus();
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
    click(/^Project: Sort ascending/);
    expect(screen.getByRole("status")).toHaveTextContent("Showing 1–4 of 8");
    expect(screen.getByText("Data migration")).toBeInTheDocument();
    expect(
      screen.getByRole("columnheader", { name: /^Project:/ }),
    ).toHaveAttribute("aria-sort", "ascending");
    click(/^Project: Sort descending/);
    expect(screen.getAllByRole("row")[1]).toHaveTextContent("Search index");
    expect(await axe(container)).toHaveNoViolations();
  });

  it("filters by lead and status, restoring focus when clearing empty results", async () => {
    const { container } = render(<Dashboard />);
    const search = screen.getByRole("searchbox", { name: "Search projects" });
    click("Next page");
    fireEvent.change(search, { target: { value: "  aLEX  " } });
    expect(screen.getByRole("status")).toHaveTextContent("Showing 1–3 of 3");
    filter("paused");
    expect(screen.getAllByRole("row")).toHaveLength(2);
    expect(screen.getByText("Partner hub")).toBeInTheDocument();
    expect(totals()).toEqual(["8", "5", "3", "3"]);
    fireEvent.change(search, { target: { value: "Client portal" } });
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
    expect(
      screen.getByRole("region", { name: "Search results" }),
    ).toHaveTextContent("No matching projects");
    expect(await axe(container)).toHaveNoViolations();
    click("Clear filters");
    expect(search).toHaveFocus();
    expect(search).toHaveValue("");
    expect(screen.getByRole("combobox")).toHaveValue("all");
    expect(screen.getByRole("status")).toHaveTextContent("Showing 1–4 of 8");
  });

  it("keeps local actions scoped to each preview and resets them on remount", () => {
    const { rerender } = render(<Dashboard key="initial" />);
    const action = screen.getByRole("button", { name: "Pause Client portal" });
    action.focus();
    fireEvent.click(action);
    expect(
      screen.getByRole("button", { name: "Resume Client portal" }),
    ).toHaveFocus();
    expect(totals()).toEqual(["8", "4", "4", "3"]);
    rerender(<Dashboard key="reset" />);
    expect(
      screen.getByRole("button", { name: "Pause Client portal" }),
    ).toBeEnabled();
    expect(totals()).toEqual(["8", "5", "3", "3"]);
  });

  it("updates workspace counts and returns to a valid page after pausing the last filtered row", () => {
    render(<Dashboard />);
    filter("active");
    click("Next page");
    click("Pause Search index");
    expect(totals()).toEqual(["8", "4", "4", "3"]);
    expect(screen.getByRole("searchbox")).toHaveFocus();
    expect(screen.getByRole("status")).toHaveTextContent(
      "Search index paused.",
    );
    expect(screen.getByRole("status")).toHaveTextContent("Showing 1–4 of 4");
    expect(screen.queryByRole("navigation")).not.toBeInTheDocument();
    expect(screen.queryByText("Search index")).not.toBeInTheDocument();
    filter("paused");
    click("Resume Search index");
    expect(screen.getByRole("status")).toHaveTextContent(
      "Search index resumed.",
    );
    expect(totals()).toEqual(["8", "5", "3", "3"]);
  });
});
