import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SiteAnalytics } from "@/components/privacy/site-analytics";
import { BrandedDemoPreview } from "@/components/theme-builder/branded-demo-preview";
import { BrandedDemoActions } from "@/components/theme-builder/branded-demo-actions";
import {
  BRANDED_DEMO_PATH,
  defaultBrandedDemo,
} from "@/components/theme-builder/branded-demo-link";
import { updateThemeBuilderField } from "@/components/theme-builder/theme-builder-state";
import { readThemeShareLink } from "@/components/theme-builder/theme-share-link";

vi.mock("fumadocs-ui/provider/base", () => ({
  useTheme: () => ({ resolvedTheme: "light" }),
}));
vi.mock("@vercel/analytics/react", () => ({
  Analytics: () => <span>Analytics</span>,
}));
vi.mock("@/components/privacy/consent-gated-gtm", () => ({
  ConsentGatedGtm: () => <span>GTM</span>,
}));

const initial = "#demo=1&palette=monochrome&font=geist&mode=light&view=table";
const custom = "#demo=1&brand=2563eb&font=mona-sans&mode=dark&view=marketing";
const button = (name: string) => screen.getByRole("button", { name });

function preview(suffix: string) {
  history.replaceState(null, "", BRANDED_DEMO_PATH + suffix);
  return render(
    <BrandedDemoPreview
      demoOrigin={null}
      source={{
        directory: "data-table",
        files: [{ path: "index.tsx", content: "", language: "tsx" }],
      }}
      nextStep={<span>Free block next step</span>}
    />,
  );
}

afterEach(() => {
  history.replaceState(null, "", "/");
  vi.unstubAllGlobals();
});

it("copies only the safe public demo from the editor and disables sharing invalid changes", async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { clipboard: { writeText } });
  const { state, font } = defaultBrandedDemo();
  const named = updateThemeBuilderField(state, "name", "Confidential project");
  const { rerender } = render(<BrandedDemoActions state={named} font={font} />);
  fireEvent.click(button("Copy demo link"));
  expect(await screen.findByText("Demo link copied.")).toBeInTheDocument();
  expect(writeText).toHaveBeenCalledWith(
    location.origin + BRANDED_DEMO_PATH + initial,
  );
  rerender(
    <BrandedDemoActions
      state={updateThemeBuilderField(named, "brandColor", "#xx")}
      font={font}
    />,
  );
  expect(button("Preview demo")).toBeDisabled();
  expect(button("Copy demo link")).toBeDisabled();
  expect(screen.getByText(/Correct the theme/)).toBeVisible();
});

it("keeps the active style on return, reports an unavailable demo, and resets only the preview", async () => {
  const original = document.documentElement.outerHTML.split(">")[0];
  preview(custom);
  expect(screen.getByRole("tabpanel")).toHaveClass("dark");
  expect(screen.getByRole("tabpanel").style.fontFamily).toContain("Mona Sans");
  const editor = screen.getByRole<HTMLAnchorElement>("link", {
    name: "Theme Builder",
  });
  const restored = readThemeShareLink(editor.hash);
  expect(restored?.ok && restored.value.font.id).toBe("mona-sans");
  expect(restored?.ok && restored.value.state.previewMode).toBe("dark");
  fireEvent.click(button("Explore Projects"));
  const projects = screen.getByRole("tab", { name: "Projects" });
  expect(projects).toHaveFocus();
  expect(location.hash).toBe(custom.replace("marketing", "projects"));
  expect(
    screen.getByText("The interactive preview is unavailable."),
  ).toBeVisible();
  expect(
    screen.getByRole("link", { name: "Projects license and source access" }),
  ).toHaveAttribute("href", "/ui-pro/projects#projects-licence");
  fireEvent.click(screen.getByRole("radio", { name: "Light" }));
  expect(location.hash).toContain("mode=light&view=projects");
  fireEvent.click(button("Reset"));
  expect(
    screen.getByRole("tab", { name: "Data Table", selected: true }),
  ).toBeVisible();
  expect(screen.getByText("Free block next step")).toBeVisible();
  expect(button("Free code and ZIP")).toHaveAttribute("aria-expanded", "false");
  expect(location.hash).toBe(initial);
  expect(document.documentElement.outerHTML.split(">")[0]).toBe(original);
});

it("removes invalid inputs, offers a selectable fallback and clears stale copy feedback", async () => {
  vi.stubGlobal("navigator", {
    clipboard: { writeText: vi.fn().mockRejectedValue(new Error("blocked")) },
  });
  preview("?unknown=private");
  expect(screen.getByText(/This demo link is invalid/)).toBeVisible();
  expect(location.search).toBe("");
  expect(location.hash).toBe(initial);
  fireEvent.click(button("Copy demo link"));
  const fallback = await screen.findByRole<HTMLInputElement>("textbox", {
    name: "Demo link",
  });
  expect(fallback.value).toBe(location.href);
  fallback.focus();
  expect(fallback.selectionEnd).toBe(fallback.value.length);
  const tab = screen.getByRole("tab", { name: "Data Table" });
  tab.focus();
  fireEvent.keyDown(tab, { key: "End" });
  await waitFor(() =>
    expect(screen.getByRole("tab", { name: "Marketing" })).toHaveFocus(),
  );
  expect(screen.queryByRole("textbox", { name: "Demo link" })).toBeNull();
  expect(location.hash).toContain("view=marketing");
});

it.each([
  BRANDED_DEMO_PATH + custom,
  "/fr" + BRANDED_DEMO_PATH + "?brand=%232563eb",
  "/tools/theme-builder#theme=configuration",
])(
  "never initializes URL collection from %s, including history navigation",
  (url) => {
    history.replaceState(null, "", url);
    const mounted = render(<SiteAnalytics gtmId="GTM-TEST" />);
    expect(mounted.container).toBeEmptyDOMElement();
    history.pushState(null, "", "/ui-pro/projects");
    mounted.rerender(<SiteAnalytics gtmId="GTM-TEST" />);
    expect(mounted.container).toBeEmptyDOMElement();
    mounted.unmount();
    render(<SiteAnalytics gtmId="GTM-TEST" />);
    expect(screen.getByText("GTM")).toBeVisible();
    expect(screen.getByText("Analytics")).toBeVisible();
  },
);
