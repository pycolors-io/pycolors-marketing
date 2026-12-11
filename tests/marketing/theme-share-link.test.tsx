import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { ThemeConfigurationControls } from "@/components/theme-builder/theme-configuration-controls";
import {
  createThemeBuilderState,
  selectThemeBuilderMode,
  updateThemeBuilderField,
} from "@/components/theme-builder/theme-builder-state";
import { APPEARANCE_DEFAULTS } from "@/lib/appearance-contract";
import { DEFAULT_THEME_FONT } from "@/components/theme-builder/theme-typography";
import {
  createThemeConfigurationFile,
  MAX_THEME_CONFIGURATION_BYTES,
} from "@/components/theme-builder/theme-configuration";
import {
  createThemeShareLink,
  readThemeShareLink,
} from "@/components/theme-builder/theme-share-link";

const path = "/fr/tools/theme-builder";
function settings() {
  const state = selectThemeBuilderMode(
    updateThemeBuilderField(createThemeBuilderState(), "name", "Équipe Indigo"),
    "dark",
  );
  return {
    state,
    font: DEFAULT_THEME_FONT,
    appearance: { ...APPEARANCE_DEFAULTS, radius: "large" } as const,
    onRestore: vi.fn(),
  };
}
afterEach(() => {
  history.replaceState(null, "", "/");
  vi.unstubAllGlobals();
});

it("copies the current appearance without changing the address, then reopens it after navigation", async () => {
  const props = settings();
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal(
    "navigator",
    Object.create(window.navigator, { clipboard: { value: { writeText } } }),
  );
  history.replaceState(null, "", path + "?ref=campaign#theme-builder-export");
  const { unmount } = render(<ThemeConfigurationControls {...props} />);
  expect(props.onRestore).not.toHaveBeenCalled();
  expect(writeText).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: /Copy theme link/u }));
  await screen.findByText("Theme link copied.");
  const shared = new URL(writeText.mock.calls[0]![0]);
  expect(decodeURIComponent(shared.hash)).not.toContain("\n");
  expect(shared.pathname).toBe(path);
  expect(shared.search).toBe("");
  expect(location.hash).toBe("#theme-builder-export");
  unmount();
  history.replaceState(null, "", shared.href);
  const { rerender } = render(<ThemeConfigurationControls {...props} />, {
    wrapper: ({ children }) => (
      <StrictMode>
        <section id="theme-builder-workspace" tabIndex={-1}>
          {children}
        </section>
      </StrictMode>
    ),
  });
  await waitFor(() => expect(props.onRestore).toHaveBeenCalledOnce());
  expect(props.onRestore).toHaveBeenCalledWith({
    state: props.state,
    appearance: props.appearance,
    font: props.font,
  });
  expect(document.activeElement).toBe(
    document.getElementById("theme-builder-workspace"),
  );
  const onRestoreAfterEdit = vi.fn();
  rerender(
    <ThemeConfigurationControls
      {...props}
      state={updateThemeBuilderField(props.state, "name", "Local edit")}
      onRestore={onRestoreAfterEdit}
    />,
  );
  expect(onRestoreAfterEdit).not.toHaveBeenCalled();
  expect(location.hash).toBe(shared.hash);
});

it.each([
  ["unavailable", undefined],
  [
    "denied",
    { writeText: vi.fn().mockRejectedValue(new Error("Permission denied")) },
  ],
])(
  "offers a selectable link with the same configuration when clipboard access is %s",
  async (_reason, clipboard) => {
    const props = settings();
    vi.stubGlobal(
      "navigator",
      Object.create(window.navigator, { clipboard: { value: clipboard } }),
    );
    history.replaceState(null, "", path);
    const { rerender } = render(<ThemeConfigurationControls {...props} />);
    fireEvent.click(screen.getByRole("button", { name: /Copy theme link/u }));
    const field = await screen.findByRole<HTMLInputElement>("textbox", {
      name: "Theme link",
    });
    const restored = readThemeShareLink(new URL(field.value).hash);
    expect(restored?.ok && restored.value.state.draft).toEqual(
      props.state.draft,
    );
    rerender(
      <ThemeConfigurationControls
        {...props}
        state={updateThemeBuilderField(props.state, "brandColor", "#12")}
      />,
    );
    expect(screen.queryByRole("textbox", { name: "Theme link" })).toBeNull();
    expect(
      screen.getByRole("button", { name: /Copy theme link/u }),
    ).toBeDisabled();
  },
);

it("validates the shared format and size while leaving unrelated fragments alone", () => {
  const { state, font, appearance } = settings();
  const file = createThemeConfigurationFile(state, font, appearance);
  const corrupted = JSON.stringify({
    ...JSON.parse(file.content),
    previewMode: "unsupported",
  });
  const invalid = createThemeShareLink(location.origin + path, corrupted);
  expect(readThemeShareLink(new URL(invalid!).hash)?.ok).toBe(false);
  expect(
    createThemeShareLink(
      location.origin + path,
      "a".repeat(MAX_THEME_CONFIGURATION_BYTES + 1),
    ),
  ).toBeNull();
  for (const hash of [
    "#theme=",
    "#theme=%GG",
    "#theme=" + "a".repeat(3 * MAX_THEME_CONFIGURATION_BYTES + 1),
  ]) {
    expect(readThemeShareLink(hash)?.ok).toBe(false);
  }
  for (const anchor of [
    "",
    "#theme-builder-export",
    "#theme-builder-workspace",
  ]) {
    expect(readThemeShareLink(anchor)).toBeNull();
  }
});
