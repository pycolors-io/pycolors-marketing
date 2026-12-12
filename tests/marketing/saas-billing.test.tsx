import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import { Billing } from "@/components/saas-pages/billing";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Billing demonstration", () => {
  it("shows a consistent monthly cycle and switches invoice details in place", () => {
    const onRecover = vi.fn();
    render(<Billing failed={false} onRecover={onRecover} />);
    const plan = screen.getByRole("region", { name: "Subscription" });
    expect(plan).toHaveTextContent("€48 per month");
    expect(plan).toHaveTextContent("May 1, 2026");
    expect(
      screen.getByRole("region", { name: "Payment method" }),
    ).toHaveTextContent("Demo card");
    const table = within(
      screen.getByRole("table", { name: "Invoice history" }),
    );
    expect(table.getAllByText("€48")).toHaveLength(3);
    expect(table.getAllByText("Paid")).toHaveLength(3);

    const latest = table.getByRole("button", { name: "View invoice NS-2604" });
    latest.focus();
    fireEvent.click(latest);
    expect(latest).toHaveFocus();
    const details = screen.getByRole("status");
    expect(latest).toHaveAttribute("aria-controls", details.id);
    expect(latest).toHaveAttribute("aria-expanded", "true");
    expect(details).toHaveTextContent("Invoice NS-2604");
    expect(details).toHaveTextContent("Apr 1, 2026");
    expect(details).toHaveTextContent("4 seats at €12 each");
    expect(details).toHaveTextContent("€48");

    fireEvent.click(
      table.getByRole("button", { name: "View invoice NS-2603" }),
    );
    expect(latest).toHaveAttribute("aria-expanded", "false");
    expect(details).toHaveTextContent("Mar 1, 2026");
    expect(details).not.toHaveTextContent("NS-2604");
    fireEvent.click(
      table.getByRole("button", { name: "Close invoice NS-2603" }),
    );
    expect(details).toBeEmptyDOMElement();
    expect(onRecover).not.toHaveBeenCalled();
  });

  it("recovers only the overdue invoice locally and keeps its open details in sync", async () => {
    const request = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValue(new Error("Unexpected request"));
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    const persist = vi.spyOn(Storage.prototype, "setItem");
    const onRecover = vi.fn();
    const view = render(<Billing failed onRecover={onRecover} />);
    const plan = screen.getByRole("region", { name: "Subscription" });
    expect(plan).toHaveTextContent("Past due");
    expect(plan).toHaveTextContent("Apr 1, 2026");
    expect(screen.getAllByText("Paid")).toHaveLength(2);
    fireEvent.click(
      screen.getByRole("button", { name: "View invoice NS-2604" }),
    );
    expect(screen.getByRole("status")).toHaveTextContent("Unpaid");
    expect(await axe(view.container)).toHaveNoViolations();

    fireEvent.click(screen.getByRole("button", { name: "Retry payment" }));
    expect(onRecover).toHaveBeenCalledOnce();
    view.rerender(<Billing failed={false} onRecover={onRecover} />);
    expect(screen.getByText("Subscription")).toHaveFocus();
    expect(screen.queryByText("Retry payment")).not.toBeInTheDocument();
    expect(plan).toHaveTextContent("Active");
    expect(plan).toHaveTextContent("May 1, 2026");
    expect(screen.getByRole("status")).toHaveTextContent("Paid");
    expect(screen.queryByText("Unpaid")).not.toBeInTheDocument();
    view.rerender(<Billing key="reset" failed={false} onRecover={onRecover} />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(persist).not.toHaveBeenCalled();
    expect(request).not.toHaveBeenCalled();
    expect(open).not.toHaveBeenCalled();
  });
});
