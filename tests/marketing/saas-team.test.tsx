import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { Team } from "@/components/saas-pages/team";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Team management preview", () => {
  it("combines name and email search with the role filter without hiding invitations", () => {
    render(<Team />);
    const members = within(screen.getByRole("region", { name: "Members" }));
    const search = members.getByRole("searchbox", {
      name: "Search team members",
    });
    const filter = members.getByRole("combobox", { name: "Filter by role" });
    expect(members.getAllByRole("listitem")).toHaveLength(3);
    fireEvent.change(search, { target: { value: "  LEE  " } });
    expect(members.getByRole("status")).toHaveTextContent(
      "Showing 1 of 3 members",
    );
    expect(members.getByRole("listitem")).toHaveTextContent("Jordan Lee");
    fireEvent.change(filter, { target: { value: "owner" } });
    expect(members.getByText("No team members found")).toBeVisible();
    expect(
      screen.getByRole("heading", { name: "sam@example.com" }),
    ).toBeVisible();
    fireEvent.change(search, { target: { value: "ALEX@" } });
    expect(members.getByRole("listitem")).toHaveTextContent("Alex Morgan");
    expect(members.queryByRole("button")).toBeNull();
  });

  it("changes an editable role and restores focus when the filter removes its row", () => {
    render(<Team />);
    const filter = screen.getByRole("combobox", { name: "Filter by role" });
    fireEvent.change(filter, { target: { value: "member" } });
    const promote = screen.getByRole("button", {
      name: "Make admin — Casey Park",
    });
    promote.focus();
    fireEvent.click(promote);
    expect(filter).toHaveFocus();
    expect(screen.getByText("No team members found")).toBeVisible();
    expect(
      screen.getByText("New role for Casey Park — Admin"),
    ).toBeInTheDocument();
    fireEvent.change(filter, { target: { value: "" } });
    const demote = screen.getByRole("button", {
      name: "Make member — Casey Park",
    });
    demote.focus();
    fireEvent.click(demote);
    expect(
      screen.getByRole("button", { name: "Make admin — Casey Park" }),
    ).toHaveFocus();
  });

  it("invites only fictional contacts, prevents duplicates and revokes without persistence or requests", () => {
    const fetch = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("Unexpected request"));
    const persist = vi.spyOn(Storage.prototype, "setItem");
    const { rerender } = render(<Team key="initial" />);
    const panel = within(
      screen.getByRole("region", { name: "Pending invitations" }),
    );
    const contact = panel.getByRole("combobox", { name: "Sample recipient" });
    fireEvent.change(contact, { target: { value: "ari@example.com" } });
    fireEvent.click(panel.getByRole("button", { name: "Invite" }));
    expect(contact).toHaveFocus();
    expect(panel.getByRole("status")).toHaveTextContent(
      "Simulated invitation added for ari@example.com.",
    );
    expect(panel.getByRole("button", { name: "Invited" })).toBeDisabled();
    expect(panel.getAllByRole("listitem")).toHaveLength(2);
    for (const email of ["ari@example.com", "sam@example.com"]) {
      fireEvent.click(
        panel.getByRole("button", { name: "Revoke invitation for " + email }),
      );
      expect(contact).toHaveFocus();
      expect(contact).toHaveValue(email);
      expect(panel.getByRole("status")).toHaveTextContent(
        "Simulated invitation revoked for " + email,
      );
    }
    expect(panel.getByText("No pending invitations")).toBeVisible();
    expect(panel.getByRole("button", { name: "Invite" })).toBeEnabled();
    rerender(<Team key="reset" />);
    expect(
      screen.getByRole("heading", { name: "sam@example.com" }),
    ).toBeVisible();
    expect(fetch).not.toHaveBeenCalled();
    expect(persist).not.toHaveBeenCalled();
  });

  it("keeps the canonical panels accessible with and without results", async () => {
    const { container } = render(<Team />);
    expect(
      container.querySelector('[data-slot="workspace-members-panel"]'),
    ).toBeInTheDocument();
    expect(
      container.querySelector('[data-slot="workspace-invitations-panel"]'),
    ).toBeInTheDocument();
    expect((await axe(container)).violations).toEqual([]);
    fireEvent.change(screen.getByRole("searchbox"), {
      target: { value: "unknown" },
    });
    fireEvent.click(
      screen.getByRole("button", {
        name: "Revoke invitation for sam@example.com",
      }),
    );
    expect((await axe(container)).violations).toEqual([]);
  });
});
