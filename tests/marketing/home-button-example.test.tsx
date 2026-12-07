import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { HomeButtonExample } from "@/components/marketing/home-button-example";

afterEach(() => {
  vi.unstubAllGlobals();
});

it("copies the complete displayed TSX file for the selected public variant", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  const { container } = render(<HomeButtonExample />);

  fireEvent.change(screen.getByRole("combobox", { name: "Button variant" }), {
    target: { value: "secondary" },
  });
  const source = container.querySelector("pre code")!.textContent;
  fireEvent.click(screen.getByRole("button", { name: "Copy file" }));

  expect(await screen.findByRole("button", { name: "Copied" })).toBeVisible();
  expect(writeText).toHaveBeenCalledWith(source);
  expect(source).toContain("export default function GuideButton()");
  expect(source).toContain('<Button asChild variant="secondary">');
  expect(source).toContain('href="/docs/ui/button"');
  expect(source).toContain("Read the Button guide");
  fireEvent.change(screen.getByRole("combobox"), {
    target: { value: "outline" },
  });
  expect(screen.getByRole("button", { name: "Copy file" })).toBeVisible();
});

it("selects just the displayed code for a keyboard copy when clipboard access fails", async () => {
  vi.stubGlobal("navigator", {
    clipboard: { writeText: vi.fn().mockRejectedValue(new Error("Denied")) },
  });
  const { container } = render(<HomeButtonExample />);
  fireEvent.click(screen.getByRole("button", { name: "Copy file" }));

  const code = container.querySelector("pre code")!;
  await waitFor(() => expect(code).toHaveFocus());
  expect(window.getSelection()?.toString()).toBe(code.textContent);
  expect(screen.getByRole("status")).toHaveTextContent(
    "Copy unavailable. Select the code and copy it manually.",
  );
});
