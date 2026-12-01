import { useState } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BlockShowcaseTabs } from "../../components/marketing/blocks/block-showcase-tabs";

vi.mock("fumadocs-ui/components/dynamic-codeblock", () => ({
  DynamicCodeBlock: ({ code }: { code: string }) => (
    <pre data-testid="highlighted-source">{code}</pre>
  ),
}));

const source =
  'import { Button } from "@pycolors/ui";\nexport const Action = () => <Button>Save</Button>;';
function Demo() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Count {count}</button>;
}
function showcase() {
  return render(
    <BlockShowcaseTabs
      preview={<Demo />}
      previewHref="/blocks/data/stats-overview/preview"
      source={{
        directory: "src/components/blocks/action",
        files: [{ path: "index.tsx", content: source, language: "tsx" }],
      }}
    />,
  );
}
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Block showcase", () => {
  it("defers highlighting, preserves demo state across tabs and resets explicitly", () => {
    showcase();
    expect(screen.queryByTestId("highlighted-source")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Count 0" }));
    const preview = screen.getByRole("tab", { name: "Preview" });
    preview.focus();
    fireEvent.keyDown(preview, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Code" })).toHaveFocus();
    expect(screen.getByTestId("highlighted-source")).toHaveTextContent("Save");
    fireEvent.keyDown(screen.getByRole("tab", { name: "Code" }), {
      key: "Home",
    });
    expect(screen.getByRole("button", { name: "Count 1" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Reset preview" }));
    expect(screen.getByRole("button", { name: "Count 0" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Mobile preview" }));
    expect(
      screen.getByRole("button", { name: "Mobile preview" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("closes preview options on Escape, after an action and on an outside press", () => {
    showcase();
    const options = screen.getByRole("button", { name: "Preview options" });
    const commands = screen.getByRole("group", { name: "Preview options" });
    expect(options).toHaveAttribute("aria-controls", commands.id);
    fireEvent.click(options);
    expect(options).toHaveAttribute("aria-expanded", "true");
    const mobile = screen.getByRole("button", { name: "Mobile preview" });
    mobile.focus();
    fireEvent.keyDown(mobile, { key: "Escape" });
    expect(options).toHaveFocus();
    expect(options).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(options);
    fireEvent.click(mobile);
    expect(mobile).toHaveAttribute("aria-pressed", "true");
    expect(options).toHaveFocus();
    expect(options).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(options);
    fireEvent.pointerDown(document.body);
    expect(options).toHaveAttribute("aria-expanded", "false");
  });

  it("keeps the fullscreen exit reachable while reading the public source", () => {
    let active: Element | null = null;
    const exit = vi.fn(async () => {
      active = null;
      document.dispatchEvent(new Event("fullscreenchange"));
    });
    Object.defineProperties(document, {
      fullscreenEnabled: { configurable: true, value: true },
      fullscreenElement: { configurable: true, get: () => active },
      exitFullscreen: { configurable: true, value: exit },
    });
    try {
      const { container } = showcase();
      const studio = container.firstElementChild!;
      const enter = vi.fn(async () => {
        active = studio;
        document.dispatchEvent(new Event("fullscreenchange"));
      });
      Object.defineProperty(studio, "requestFullscreen", { value: enter });
      fireEvent.click(screen.getByRole("button", { name: "Enter fullscreen" }));
      expect(enter).toHaveBeenCalledOnce();
      const code = screen.getByRole("tab", { name: "Code" });
      fireEvent.click(code);
      expect(screen.getByTestId("highlighted-source")).toHaveTextContent(
        "Save",
      );
      fireEvent.click(screen.getByRole("button", { name: "Exit full screen" }));
      expect(exit).toHaveBeenCalledOnce();
      expect(
        screen.queryByRole("button", { name: "Exit full screen" }),
      ).toBeNull();
      expect(code).toHaveFocus();
    } finally {
      Reflect.deleteProperty(document, "fullscreenEnabled");
      Reflect.deleteProperty(document, "fullscreenElement");
      Reflect.deleteProperty(document, "exitFullscreen");
    }
  });

  it("copies the complete source and offers manual selection on clipboard failure", async () => {
    const writeText = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error("Denied"));
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    showcase();
    fireEvent.click(screen.getByRole("tab", { name: "Code" }));
    fireEvent.click(screen.getByRole("button", { name: "Copy file" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent("index.tsx copied."),
    );
    expect(writeText).toHaveBeenCalledWith(source);
    fireEvent.click(screen.getByRole("button", { name: "File copied" }));
    await waitFor(() =>
      expect(screen.getByRole("status")).toHaveTextContent(
        "Select the code and copy it manually.",
      ),
    );
    expect(screen.getByTestId("highlighted-source").textContent).toBe(source);
  });
});
