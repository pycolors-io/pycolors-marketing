import * as React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { axe } from "vitest-axe";
import {
  BrandedMarketing,
  BrandedTable,
} from "@/components/theme-builder/branded-demo-surfaces";
import { createCopy } from "@/lib/i18n/copy-core";
import * as copyModule from "@/lib/i18n/use-copy";
import clientKeys from "@/messages/client-keys.json";
import fr from "@/messages/fr.json";

describe("Branded demo surfaces", () => {
  it("localizes the interactive table and product presentation with the French client catalogue", () => {
    const messages: Record<string, string> = fr.site;
    const french = createCopy(
      "fr",
      Object.assign((key: string) => messages[key] ?? key, {
        has: (key: string) => clientKeys.includes(key),
      }),
    );
    const locale = vi.spyOn(copyModule, "useCopy").mockReturnValue(french);
    try {
      const { rerender } = render(<BrandedTable />);
      expect(
        screen.getByRole("heading", { name: "Répertoire clients" }),
      ).toBeVisible();
      const search = screen.getByRole("searchbox", {
        name: "Rechercher des éléments",
      });
      fireEvent.change(search, { target: { value: "Fabrikam" } });
      fireEvent.click(
        screen.getByRole("button", { name: "Inspecter Fabrikam" }),
      );
      expect(screen.getByText(/Sélection locale.*Fabrikam/)).toBeVisible();
      fireEvent.change(screen.getByRole("combobox", { name: "État" }), {
        target: { value: "Paused" },
      });
      expect(
        screen.getByText("Aucun enregistrement correspondant"),
      ).toBeVisible();
      fireEvent.click(
        screen.getByRole("button", { name: "Réinitialiser les filtres" }),
      );
      expect(search).toHaveFocus();
      expect(screen.getByText("Northwind")).toBeVisible();
      rerender(<BrandedMarketing onPreviewProjects={vi.fn()} />);
      expect(
        screen.getByRole("heading", { name: "Vos projets en un coup d’œil." }),
      ).toBeVisible();
      expect(screen.getByText("7 tâches sur 8")).toBeVisible();
      expect(
        screen.getByRole("button", { name: "Découvrir Projects" }),
      ).toBeVisible();
    } finally {
      locale.mockRestore();
    }
  });

  it("offers a single action to open Projects from the product presentation", async () => {
    const onPreviewProjects = vi.fn();
    const { container } = render(
      <BrandedMarketing onPreviewProjects={onPreviewProjects} />,
    );
    expect(
      screen.getByRole("heading", { name: "Active projects" }),
    ).toBeVisible();
    expect(screen.getByText("7 of 8 tasks")).toBeVisible();
    const cta = screen.getByRole("button", { name: "Explore Projects" });
    expect(onPreviewProjects).not.toHaveBeenCalled();
    fireEvent.click(cta);
    expect(onPreviewProjects).toHaveBeenCalledTimes(1);
    expect(await axe(container)).toHaveNoViolations();
  });
});
