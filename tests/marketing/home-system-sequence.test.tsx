import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import { axe } from "vitest-axe";
import { HomeSystemSequence } from "@/components/marketing/home-system-sequence";

const captures = {
  components: "UI library capture",
  blocks: "Public Block capture",
  application: "Starter Free capture",
};

const labels = {
  components: "UI components",
  blocks: "Reusable blocks",
  application: "Application starters",
  preview: "Illustrative composition",
};

afterEach(() => {
  cleanup();
});

describe("home system composition", () => {
  it("lets visitors compose each layer with labelled native controls", () => {
    const { container } = render(
      <HomeSystemSequence labels={labels} captures={captures} />,
    );
    const group = screen.getByRole("group", { name: labels.preview });
    const buttons = within(group).getAllByRole("button");
    expect(buttons).toHaveLength(3);
    expect(buttons[0]).toHaveAttribute("aria-pressed", "true");
    for (const [stage, label] of Object.entries(labels).slice(0, 3)) {
      const button = within(group).getByRole("button", { name: label });
      fireEvent.click(button);
      expect(button).toHaveAttribute("aria-pressed", "true");
      expect(
        buttons.filter(
          (control) => control.getAttribute("aria-pressed") === "true",
        ),
      ).toHaveLength(1);
      expect(container.querySelector("[data-stage]")).toHaveAttribute(
        "data-stage",
        stage,
      );
    }
    buttons[0]!.focus();
    expect(buttons[0]).toHaveFocus();
    expect(buttons[0]).toHaveAttribute("type", "button");
  });

  it("renders localized controls and the product captures on the server", () => {
    const html = renderToString(
      <HomeSystemSequence
        captures={captures}
        labels={{
          components: "Composants UI",
          blocks: "Blocs réutilisables",
          application: "Starters applicatifs",
          preview: "Composition des écrans",
        }}
      />,
    );
    expect(html).toContain("Composants UI");
    expect(html).toContain("Blocs réutilisables");
    expect(html).toContain("Starters applicatifs");
    expect(html).toContain("Composition des écrans");
    expect(html).toContain('data-stage="components"');
    expect(html).not.toContain("Illustrative composition");
    expect(html).not.toContain('data-scroll-linked="true"');
  });

  it("exposes only the selected product capture and keeps the preview outside the interaction tree", async () => {
    const { container } = render(
      <HomeSystemSequence labels={labels} captures={captures} />,
    );
    const illustration = container.querySelector("[data-stage]")!;
    expect(
      illustration.querySelector('[aria-hidden="false"]'),
    ).toHaveTextContent(captures.components);
    expect(
      illustration.querySelectorAll('[data-layer][aria-hidden="true"]'),
    ).toHaveLength(2);
    expect(
      illustration.querySelector(
        "button, a, input, select, textarea, [tabindex]",
      ),
    ).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole("button", { name: labels.application }));
    expect(await axe(container)).toHaveNoViolations();
  });
});
