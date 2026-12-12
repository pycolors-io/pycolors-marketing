import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { ProjectsDemoStage } from "@/components/ui-pro/projects-demo-stage";
import { getSiteStyle, setSiteStyle } from "@/lib/use-site-style";
import {
  demoPaletteState,
  demoPaletteTokens,
  type DemoPalette,
} from "@/lib/demo-palette";

function tokensFor(palette: DemoPalette) {
  return demoPaletteTokens(demoPaletteState(palette)!);
}

const origin = "https://demo.example.com";
const site = vi.hoisted(
  (): { resolvedTheme?: "light" | "dark"; forcedTheme?: "dark" } => ({}),
);
vi.mock("fumadocs-ui/provider/base", () => ({ useTheme: () => site }));

function stage(url: string, priority = false) {
  return (
    <ProjectsDemoStage
      url={url}
      priority={priority}
      pending={!url}
      preview
      tabs={null}
      action={<button>Get the code</button>}
      fallback={<p>Project list example</p>}
    />
  );
}

function confirmDemo(
  frame: HTMLIFrameElement,
  from: string,
  theme: "light" | "dark" = "light",
  palettes = false,
) {
  fireEvent(
    window,
    new MessageEvent("message", {
      origin: from,
      source: frame.contentWindow,
      data: { type: "pycolors-projects:theme", theme, palettes },
    }),
  );
}

function observeProximity() {
  let intersect: (entries: { isIntersecting: boolean }[]) => void;
  const disconnect = vi.fn();
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(callback: typeof intersect) {
        intersect = callback;
      }
      observe() {}
      disconnect = disconnect;
    },
  );
  return {
    approach: () => act(() => intersect([{ isIntersecting: true }])),
    disconnect,
  };
}

afterEach(() => {
  act(() => setSiteStyle("mono"));
  site.resolvedTheme = undefined;
  site.forcedTheme = undefined;
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("applies the latest site theme when ready and preserves local theme choices until the site changes", () => {
  site.resolvedTheme = "light";
  const url = origin + "/?theme=light";
  const { rerender } = render(stage(url, true));
  const frame = screen.getByTitle<HTMLIFrameElement>(
    "Interactive Projects demo",
  );
  const src = frame.src;
  const send = vi
    .spyOn(frame.contentWindow!, "postMessage")
    .mockImplementation(() => {});

  site.forcedTheme = "dark";
  rerender(stage(url, true));
  confirmDemo(frame, "https://other.example.com");
  expect(send).not.toHaveBeenCalled();
  confirmDemo(frame, origin);
  expect(send).toHaveBeenLastCalledWith(
    { type: "pycolors-projects:theme", theme: "dark" },
    origin,
  );

  confirmDemo(frame, origin, "dark");
  const toggle = screen.getByRole("button", { name: "Dark mode" });
  expect(toggle).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(toggle);
  expect(send).toHaveBeenLastCalledWith(
    { type: "pycolors-projects:theme", theme: "light" },
    origin,
  );
  send.mockClear();
  confirmDemo(frame, origin, "light");
  expect(toggle).toHaveAttribute("aria-pressed", "false");
  rerender(stage(url, true));
  expect(send).not.toHaveBeenCalled();

  site.forcedTheme = undefined;
  rerender(stage(url, true));
  expect(send).toHaveBeenLastCalledWith(
    { type: "pycolors-projects:theme", theme: "light" },
    origin,
  );
  site.resolvedTheme = "dark";
  rerender(stage(url, true));
  expect(send).toHaveBeenLastCalledWith(
    { type: "pycolors-projects:theme", theme: "dark" },
    origin,
  );
  expect(screen.getByTitle("Interactive Projects demo")).toBe(frame);
  expect(frame.src).toBe(src);
});

it("themes the demo with Theme Builder palettes only, and carries the palette into the standalone demo", () => {
  site.resolvedTheme = "dark";
  render(stage(origin + "/?view=board&theme=dark", true));
  const frame = screen.getByTitle<HTMLIFrameElement>(
    "Interactive Projects demo",
  );
  const src = frame.src;
  const send = vi
    .spyOn(frame.contentWindow!, "postMessage")
    .mockImplementation(() => {});
  confirmDemo(frame, origin);
  expect(screen.queryByRole("combobox", { name: "Color palette" })).toBeNull();
  confirmDemo(frame, "https://other.example.com", "dark", true);
  expect(screen.queryByRole("combobox", { name: "Color palette" })).toBeNull();
  confirmDemo(frame, origin, "dark", true);
  const select = screen.getByRole("combobox", { name: "Color palette" });
  for (const id of [
    "indigo-ledger",
    "emerald-console",
    "monochrome",
  ] as const) {
    fireEvent.change(select, { target: { value: id } });
    const palette = tokensFor({ kind: "preset", id });
    // Every palette follows the current color theme (dark here).
    expect(send).toHaveBeenLastCalledWith(
      { type: "pycolors-projects:theme", theme: "dark", palette },
      origin,
    );
    confirmDemo(frame, origin, "dark", true);
    expect(screen.getByRole("button", { name: "Dark mode" })).toBeVisible();
    const link = screen.getByRole<HTMLAnchorElement>("link", {
      name: "Open demo in a new tab",
    });
    expect(JSON.parse(new URL(link.href).searchParams.get("palette")!)).toEqual(
      palette,
    );
    expect(new URL(link.href).searchParams.get("theme")).toBe("dark");
    expect(
      screen.getByRole<HTMLAnchorElement>("link", {
        name: "Open in Theme Builder",
      }).href,
    ).toContain("/tools/theme-builder#theme=");
    expect(screen.getByTitle("Interactive Projects demo")).toBe(frame);
    expect(frame.src).toBe(src);
    // The demo palette never restyles the rest of the site.
    expect(getSiteStyle()).toBe("mono");
  }
});

it("generates a palette from the visitor's brand color", () => {
  site.resolvedTheme = "light";
  render(stage(origin + "/?view=board", true));
  const frame = screen.getByTitle<HTMLIFrameElement>(
    "Interactive Projects demo",
  );
  const send = vi
    .spyOn(frame.contentWindow!, "postMessage")
    .mockImplementation(() => {});
  confirmDemo(frame, origin, "light", true);
  fireEvent.change(screen.getByRole("combobox", { name: "Color palette" }), {
    target: { value: "brand" },
  });
  fireEvent.change(screen.getByLabelText("Brand color"), {
    target: { value: "#e11d48" },
  });
  const palette = tokensFor({ kind: "brand", color: "#e11d48" });
  expect(palette.light["--primary"]).toBe("#e11d48");
  expect(send).toHaveBeenLastCalledWith(
    { type: "pycolors-projects:theme", theme: "light", palette },
    origin,
  );
});

it("shows a first-paint poster until the eager demo confirms readiness", () => {
  const placeholder = document.createElement("div");
  placeholder.innerHTML = renderToStaticMarkup(stage("", true));
  expect(
    placeholder.querySelector("[aria-busy=true] [inert]"),
  ).toHaveTextContent("Project list example");
  const { rerender } = render(stage("", true));
  expect(screen.getByText("Project list example")).toBeVisible();
  rerender(stage(origin, true));
  const frame = screen.getByTitle<HTMLIFrameElement>(
    "Interactive Projects demo",
  );
  expect(frame).toHaveAttribute("loading", "eager");
  expect(frame).toHaveAttribute("inert");
  expect(
    screen.getByText("Project list example").closest("[inert]"),
  ).toHaveAttribute("aria-hidden", "true");
  confirmDemo(frame, "https://other.example.com");
  expect(screen.getByText("Project list example")).toBeVisible();
  confirmDemo(frame, origin);
  expect(screen.queryByText("Project list example")).toBeNull();
  expect(screen.getByTitle("Interactive Projects demo")).toBe(frame);
  expect(frame).not.toHaveAttribute("inert");
});

it("sends the brand only to a confirmed frame without leaking theme data into its URL", async () => {
  const bytes = new ArrayBuffer(16);
  const fetchAsset = vi.fn(async () => ({
    ok: true,
    arrayBuffer: async () => bytes,
  }));
  vi.stubGlobal("fetch", fetchAsset);
  const tokens = tokensFor({ kind: "brand", color: "#e11d48" });
  const branded = (mode: "dark" | "light", fontId: "mono" | "system") => (
    <ProjectsDemoStage
      url={origin + "/?view=list"}
      preview
      priority
      tabs={null}
      brandPreview={{ tokens, mode, fontId }}
    />
  );
  site.resolvedTheme = "light";
  const { rerender } = render(branded("dark", "mono"));
  const frame = screen.getByTitle<HTMLIFrameElement>(
    "Interactive Projects demo",
  );
  const send = vi
    .spyOn(frame.contentWindow!, "postMessage")
    .mockImplementation(() => {});
  const ready = {
    type: "pycolors-projects:theme",
    theme: "light",
    palettes: true,
    fonts: true,
  };
  const receive = (source: Window | null, from: string, data: unknown) =>
    fireEvent(
      window,
      new MessageEvent("message", { origin: from, source, data }),
    );
  receive(window, origin, ready);
  receive(frame.contentWindow, "https://other.example.com", ready);
  receive(frame.contentWindow, origin, { ...ready, fonts: "true" });
  receive(frame.contentWindow, origin, {
    ...ready,
    asset: "https://other.example.com",
  });
  expect(send).not.toHaveBeenCalled();
  expect(fetchAsset).not.toHaveBeenCalled();
  confirmDemo(frame, origin, "light", true);
  expect(send).toHaveBeenCalledExactlyOnceWith(
    { type: "pycolors-projects:theme", theme: "dark", palette: tokens },
    origin,
  );
  expect(screen.getByRole("status")).toHaveTextContent("Some theme settings");
  expect(screen.queryByRole("combobox")).toBeNull();
  expect(screen.queryByRole("button")).toBeNull();
  expect(fetchAsset).not.toHaveBeenCalled();
  receive(frame.contentWindow, origin, ready);
  await waitFor(() =>
    expect(send).toHaveBeenLastCalledWith(
      { type: "pycolors-projects:font", fontId: "mono", bytes },
      origin,
      [bytes],
    ),
  );
  expect(fetchAsset).toHaveBeenCalledWith(
    "/fonts/geist/GeistMono-Variable.woff2",
    expect.objectContaining({
      credentials: "omit",
      mode: "same-origin",
      referrerPolicy: "no-referrer",
    }),
  );
  expect(screen.queryByRole("status")).toBeNull();
  expect([...new URL(frame.src).searchParams.keys()]).toEqual(["view", "host"]);
  rerender(branded("light", "system"));
  expect(screen.getByTitle("Interactive Projects demo")).toBe(frame);
  expect(send).toHaveBeenCalledWith(
    { type: "pycolors-projects:theme", theme: "light", palette: tokens },
    origin,
  );
  expect(send).toHaveBeenLastCalledWith(
    { type: "pycolors-projects:font", fontId: "system" },
    origin,
  );
  expect(fetchAsset).toHaveBeenCalledTimes(1);
});

it("offers retry if an eager frame never completes navigation", () => {
  vi.useFakeTimers();
  render(stage(origin, true));
  expect(screen.getByText("Project list example")).toBeVisible();
  act(() => vi.advanceTimersByTime(20000));
  expect(screen.getByRole("button", { name: "Retry" })).toBeVisible();
  expect(
    screen.getByText("Project list example").closest("[inert]"),
  ).toBeNull();
});

it("waits for the lazy frame to load before timing out, and retries with a fresh frame", () => {
  vi.useFakeTimers();
  render(stage(origin));
  const first = screen.getByTitle<HTMLIFrameElement>(
    "Interactive Projects demo",
  );
  act(() => vi.runOnlyPendingTimers());
  expect(first).toBeInTheDocument();

  fireEvent.load(first);
  confirmDemo(first, "https://other.example.com");
  act(() => vi.runOnlyPendingTimers());
  expect(screen.getByRole("status")).toHaveTextContent("unavailable");
  expect(screen.getByText("Project list example")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  const next = screen.getByTitle<HTMLIFrameElement>(
    "Interactive Projects demo",
  );
  expect(next).not.toBe(first);
  fireEvent.load(next);
  confirmDemo(next, origin);
  act(() => vi.runOnlyPendingTimers());
  expect(next).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
});

it.each(["?view=board", "?component=project-editor"])(
  "offers retry for a stalled navigation only after approaching %s",
  (query) => {
    vi.useFakeTimers();
    const observer = observeProximity();
    render(stage(origin + "/" + query));
    act(() => vi.advanceTimersByTime(60000));
    expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
    observer.approach();
    expect(screen.getByTitle("Interactive Projects demo")).toBeInTheDocument();
    expect(screen.getByText("Project list example")).toBeVisible();
    act(() => vi.advanceTimersByTime(20000));
    expect(screen.getByRole("button", { name: "Retry" })).toBeVisible();
    expect(screen.queryByTitle("Interactive Projects demo")).toBeNull();
  },
);

it("preserves the load deadline and the confirmed theme when a card approaches", () => {
  vi.useFakeTimers();
  const observer = observeProximity();
  const { rerender } = render(stage(origin));
  const frame = () =>
    screen.getByTitle<HTMLIFrameElement>("Interactive Projects demo");
  fireEvent.load(frame());
  act(() => vi.advanceTimersByTime(6000));
  observer.approach();
  act(() => vi.advanceTimersByTime(2000));
  expect(screen.getByRole("button", { name: "Retry" })).toBeVisible();

  rerender(stage(origin + "/?view=overview"));
  const ready = frame();
  confirmDemo(ready, origin);
  observer.approach();
  act(() => vi.advanceTimersByTime(20000));
  expect(frame()).toBe(ready);
  expect(screen.getByRole("button", { name: "Dark mode" })).toBeEnabled();
  expect(screen.queryByText("Project list example")).toBeNull();
});

it("preserves a demo that acknowledged before the iframe's load event", () => {
  vi.useFakeTimers();
  render(stage(origin));
  const frame = screen.getByTitle<HTMLIFrameElement>(
    "Interactive Projects demo",
  );
  confirmDemo(frame, origin);
  fireEvent.load(frame);
  act(() => vi.runOnlyPendingTimers());
  expect(frame).toBeInTheDocument();
  expect(screen.queryByText("Project list example")).toBeNull();
});

it("mounts modal examples near the viewport and reveals only the acknowledged frame", () => {
  const observer = observeProximity();
  const result = render(stage(origin + "/?component=project-editor"));
  const frame = () =>
    screen.getByTitle<HTMLIFrameElement>("Interactive Projects demo");
  expect(result.container.querySelector("iframe")).toBeNull();
  observer.approach();
  const editor = frame();
  expect(editor).toHaveAttribute("loading", "eager");
  expect(editor).not.toBeVisible();
  confirmDemo(editor, origin);
  expect(editor).toBeVisible();

  result.rerender(stage(origin + "/?component=project-details"));
  expect(result.container.querySelector("iframe")).toBeNull();
  observer.approach();
  const detail = frame();
  expect(detail).not.toBeVisible();
  confirmDemo(detail, "https://other.example.com");
  expect(detail).not.toBeVisible();
  confirmDemo(detail, origin);
  expect(detail).toBeVisible();
  expect(observer.disconnect).toHaveBeenCalled();
});

it("loads a modal example without IntersectionObserver and keeps ordinary previews lazy", () => {
  vi.stubGlobal("IntersectionObserver", undefined);
  const result = render(stage(origin + "/?component=project-details"));
  const frame = () =>
    screen.getByTitle<HTMLIFrameElement>("Interactive Projects demo");
  expect(frame()).toHaveAttribute("loading", "eager");
  expect(frame()).not.toBeVisible();
  result.rerender(stage(origin + "/?view=board"));
  expect(frame()).toHaveAttribute("loading", "lazy");
  expect(frame()).toBeVisible();
});
