import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { UiConversationPreview } from "@/components/marketing/ui-conversation-preview";
import { createCopy } from "@/lib/i18n/copy-core";
import * as copyModule from "@/lib/i18n/use-copy";
import fr from "@/messages/fr.json";
import { UiWorkspacePreview } from "@/components/marketing/ui-workspace-preview";
import { createThemeBuilderState } from "@/components/theme-builder/theme-builder-state";

it("keeps the chart palette in sync with the preview controls", () => {
  const { modes } = createThemeBuilderState().generatedTheme;
  const preview = (mode: "light" | "dark") => (
    <UiWorkspacePreview mode={mode} theme={modes[mode]} modeControl={null}>
      {null}
    </UiWorkspacePreview>
  );
  const { rerender } = render(preview("light"));
  const workspace = screen.getByRole("region", { name: "Your theme in use" });
  expect(workspace).toHaveAttribute("data-preview-accent", "graphite");
  fireEvent.click(screen.getByRole("radio", { name: "Violet" }));
  rerender(preview("dark"));
  expect(workspace).toHaveAttribute("data-preview-accent", "violet");
  expect(workspace).toHaveAttribute("data-theme-builder-components", "dark");
  fireEvent.click(screen.getByRole("radio", { name: "Graphite" }));
  expect(workspace).toHaveAttribute("data-preview-accent", "graphite");
});

it("keeps the release checklist, progress and activity in sync through a workspace reset", () => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  try {
    const { generatedTheme } = createThemeBuilderState();
    render(
      <UiWorkspacePreview
        mode="light"
        theme={generatedTheme.modes.light}
        modeControl={null}
      >
        {null}
      </UiWorkspacePreview>,
    );
    const preview = within(
      screen.getByRole("region", { name: "Workspace preview" }),
    );
    const switchTo = (name: string) =>
      fireEvent.mouseDown(preview.getByRole("tab", { name }), {
        button: 0,
        ctrlKey: false,
      });
    const check = () =>
      preview.getByRole("checkbox", { name: "Check keyboard navigation" });
    const progress = () =>
      preview.getByRole("progressbar", { name: "Release checklist" });
    switchTo("Tasks");
    expect(progress()).toHaveAttribute("max", "3");
    expect(progress()).toHaveAttribute("value", "1");
    fireEvent.click(check());
    expect(progress()).toHaveAttribute("value", "2");
    switchTo("Activity");
    expect(
      preview.getByText("Completed: Check keyboard navigation"),
    ).toBeVisible();
    switchTo("Tasks");
    fireEvent.click(check());
    expect(progress()).toHaveAttribute("value", "1");
    switchTo("Activity");
    expect(
      preview.getByText("Reopened: Check keyboard navigation"),
    ).toBeVisible();
    switchTo("Settings");
    fireEvent.click(screen.getByRole("button", { name: "Reset workspace" }));
    switchTo("Tasks");
    expect(check()).not.toBeChecked();
    expect(progress()).toHaveAttribute("value", "1");
    switchTo("Activity");
    expect(
      preview.queryByText(/Check keyboard navigation/),
    ).not.toBeInTheDocument();
  } finally {
    vi.unstubAllGlobals();
  }
});

it("copies the French assistant response exactly as displayed", async () => {
  const messages: Record<string, string> = fr.site;
  const french = createCopy(
    "fr",
    Object.assign((key: string) => messages[key] ?? key, {
      has: (key: string) => Object.hasOwn(messages, key),
    }),
  );
  const locale = vi.spyOn(copyModule, "useCopy").mockReturnValue(french);
  const writeText = vi.fn().mockResolvedValue(undefined);
  vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
  try {
    render(<UiConversationPreview />);
    const response = french(
      "Start with one useful flow. Keep messages readable, copying recoverable, and the reader in control of scrolling.",
    );
    expect(screen.getByText(response)).toBeVisible();
    fireEvent.click(
      screen.getByRole("button", {
        name: french("Copy sample response {number}", { number: 1 }),
      }),
    );
    await waitFor(() => expect(writeText).toHaveBeenCalledWith(response));
  } finally {
    locale.mockRestore();
    vi.unstubAllGlobals();
  }
});

it("keeps the filtered French team directory and attendance totals in sync with the selected day", () => {
  const messages: Record<string, string> = fr.site;
  const french = createCopy(
    "fr",
    Object.assign((key: string) => messages[key] ?? key, {
      has: (key: string) => Object.hasOwn(messages, key),
    }),
  );
  const locale = vi.spyOn(copyModule, "useCopy").mockReturnValue(french);
  try {
    const { generatedTheme } = createThemeBuilderState();
    render(
      <UiWorkspacePreview
        mode="light"
        theme={generatedTheme.modes.light}
        modeControl={null}
      >
        {null}
      </UiWorkspacePreview>,
    );
    const directory = within(
      screen.getByRole("region", { name: "Annuaire de l’équipe" }),
    );
    const filter = directory.getByRole("combobox", {
      name: "Statut de présence",
    });
    const search = directory.getByRole("searchbox", {
      name: "Rechercher dans l’équipe",
    });
    const remoteTotal = screen.getByText("Télétravail", {
      selector: "dt",
    }).nextElementSibling;
    fireEvent.change(filter, { target: { value: "remote" } });
    expect(remoteTotal).toHaveTextContent("2");
    expect(directory.getByText("Amir Benali")).toBeVisible();
    expect(directory.getAllByRole("row")).toHaveLength(3);

    fireEvent.click(
      screen.getByRole("button", { name: /lun\. 23 novembre 2026/i }),
    );
    expect(remoteTotal).toHaveTextContent("3");
    expect(directory.getAllByRole("row")).toHaveLength(4);
    expect(directory.queryByText("Amir Benali")).toBeNull();
    expect(directory.getByText("Inès Moreau")).toBeVisible();
    fireEvent.change(search, { target: { value: "ingenieur frontend" } });
    expect(directory.getAllByRole("row")).toHaveLength(2);
    expect(directory.getByText("Leo Martin")).toBeVisible();

    fireEvent.change(search, { target: { value: "aucun résultat" } });
    expect(directory.getByText("Aucun membre trouvé")).toBeVisible();
    fireEvent.click(
      directory.getByRole("button", { name: "Effacer les filtres" }),
    );
    expect(search).toHaveFocus();
    expect(filter).toHaveValue("all");
    expect(directory.getByText("1–4 sur 8")).toBeVisible();
    fireEvent.click(directory.getByRole("button", { name: "Page suivante" }));
    expect(directory.getByText("5–8 sur 8")).toBeVisible();
    expect(directory.getByText("Noa Klein")).toBeVisible();
    expect(
      directory.getByRole("button", { name: "Page suivante" }),
    ).toBeDisabled();
  } finally {
    locale.mockRestore();
  }
});
